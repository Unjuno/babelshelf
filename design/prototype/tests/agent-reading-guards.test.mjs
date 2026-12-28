import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {directToolReport} from '../src/deferred-tool-search.ts';
import {planDialogueAgent} from '../src/dialogue-agent.ts';
import {bindMixedSourceLabelAnswer,explicitToolResultReply} from '../src/agent-evidence.ts';
import {AgentToolExecutionError, runReadOnlyAgentLoop} from '../src/agent-loop.ts';
import {readInputOriginal} from '../src/automatic-reading.ts';
import {prepareOriginal} from '../src/original-assets.ts';
import {makePdfText} from '../src/pdf-text.ts';
import {recordProcessingOperation} from '../src/processing-history.ts';
import {createWebCitation, createWebSnapshot} from '../src/web-evidence.ts';

const timestamp = '2026-11-11T12:00:00.000Z';
const policy = {ocrModel: 'tesseract-7', ocrReady: true, ocrLanguage: 'eng', speechModel: 'whisper-tiny', speechReady: true, speechLanguage: 'en'};
const record = (events, signal) => (tool, input, work, project) => recordProcessingOperation(tool, input, work, async a => { events.push(a); }, project, () => signal.aborted);
const raw = async (name = 'image.png', type = 'image/png') => prepareOriginal(new File(['controlled bytes'], name, {type}));
const memoryTools = [
 {id: 'memory.search', effect: 'read', network: 'none'},
 {id: 'memory.read', effect: 'read', network: 'none'}
];

test('bindMixedSourceLabelAnswer allows literal UUIDs/revisions quoted from cited Web snapshots while rejecting leaked snapshot IDs', () => {
 const page = createWebSnapshot({
  id: 'a14e399e-4248-4fba-a899-6311126bd211',
  sessionId: 'f64a73f8-854e-468e-97bd-41107ad11f96',
  provider: 'RustXNG',
  url: 'https://docs.example.test/rfc',
  title: 'RFC Guide',
  retrievedAt: timestamp,
  text: 'Example UUID 550e8400-e29b-41d4-a716-446655440000 appears in revision 2.'
 });
 const citation = createWebCitation(page, {start: 0, end: page.text.length});
 const bound = bindMixedSourceLabelAnswer(
  {answer: 'The guide lists 550e8400-e29b-41d4-a716-446655440000 in revision 2.', sources: ['S1']},
  [],
  [{label: 'S1', citation}],
  [page],
  {userText: 'What does the RFC guide list?'}
 );
 assert.equal(bound.webSources?.length, 1);
 assert.throws(
  () => bindMixedSourceLabelAnswer(
   {answer: 'Snapshot a14e399e-4248-4fba-a899-6311126bd211 lists revision 2.', sources: ['S1']},
   [],
   [{label: 'S1', citation}],
   [page],
   {userText: 'What does the RFC guide list?'}
  ),
  /implementation details/i
 );
});

test('runReadOnlyAgentLoop normalizes undefined object properties identically to omitted properties for repeat detection', async () => {
 let executions = 0;
 const plans = [
  {kind: 'tool', tool: 'memory.search', arguments: {query: 'meeting'}},
  {kind: 'tool', tool: 'memory.search', arguments: {query: 'meeting', limit: undefined}},
  {kind: 'tool', tool: 'memory.search', arguments: {query: 'meeting'}}
 ];
 await assert.rejects(runReadOnlyAgentLoop({
  allowedTools: [memoryTools[0]],
  plan: async () => plans.shift(),
  execute: async () => { executions++; throw new AgentToolExecutionError('memory.search', Error('failed')); },
  check: () => {}
 }), /same failed tool call/);
 assert.equal(executions, 1);
});

test('runReadOnlyAgentLoop catches alternating failed tool calls (A -> B -> A -> B)', async () => {
 let executions = 0;
 const a = {kind: 'tool', tool: 'memory.search', arguments: {query: 'a'}};
 const b = {kind: 'tool', tool: 'memory.read', arguments: {query: 'b'}};
 const plans = [a, b, a, b, a];
 await assert.rejects(runReadOnlyAgentLoop({
  allowedTools: memoryTools,
  plan: async () => plans.shift(),
  execute: async call => { executions++; throw new AgentToolExecutionError(call.tool, Error('failed')); },
  check: () => {}
 }), /same failed tool call/);
 assert.equal(executions, 2);
});

test('readInputOriginal rejects malformed/null adapter outputs and non-Error rejections cleanly without raw TypeError', async () => {
 const asset = await raw('image.png', 'image/png');
 const pdf = await raw('scan.pdf', 'application/pdf');
 const controller = new AbortController();
 for (const bad of [null, undefined, {}, {text: 123}]) {
  const events = [];
  const res = await readInputOriginal(asset, policy, {ocr: async () => bad}, controller.signal, () => {}, record(events, controller.signal));
  assert.equal(res.reading, undefined);
  assert.equal(res.status, 'Reading failed');
  assert.equal(events.at(-1).status, 'failed');
 }
 const pdfEvents = [];
 const badPdf = await readInputOriginal(pdf, policy, {pdf: async () => ({text: ''})}, controller.signal, () => {}, record(pdfEvents, controller.signal));
 assert.equal(badPdf.reading, undefined);
 assert.equal(badPdf.status, 'PDF extraction metadata invalid');
 assert.equal(pdfEvents.at(-1).status, 'failed');

 const blankPdf = makePdfText(pdf, 1, [{page: 1, text: '', regions: []}]);
 const blankEvents = [];
 const blank = await readInputOriginal(pdf, policy, {pdf: async () => blankPdf}, controller.signal, () => {}, record(blankEvents, controller.signal));
 assert.equal(blank.reading, undefined);
 assert.equal(blank.status, 'No text layer · OCR required');
 assert.equal(blankEvents.at(-1).status, 'failed');

 const nullReject = await readInputOriginal(asset, policy, {ocr: async () => { throw null; }}, controller.signal, () => {}, record([], controller.signal));
 assert.equal(nullReject.reading, undefined);
 assert.equal(nullReject.status, 'Reading failed');
});

test('automatic-reading gates video vision pre-check on video.frames rather than image.describe', () => {
 const src = fs.readFileSync(new URL('../src/automatic-reading.ts', import.meta.url), 'utf8');
 assert.match(src, /capabilityState\(asset\.kind==='video'\?'video\.frames':'image\.describe'/);
});

test('reporting a tool result cannot turn into a copy of a prior user or assistant turn',async()=>{
 const context={summary:'',recent:[{id:'old',user:'A different request',answer:'Earlier answer'}],refs:[],turnCount:1,currentResult:{turnId:'old'}};
 const tool={id:'user.qa-colour',effect:'read',network:'none'};
 const run=async(question,selector)=>{
  const plans=[
   {action:'tool',query:'tools.read-skill',body:JSON.stringify({id:tool.id})},
   {action:'tool',query:tool.id,body:JSON.stringify({query:'colour'})},
   {action:'capture',query:'',...selector},
  ];
  const engine={manifest:{contextTokens:8192},count:async()=>({prompt_tokens:120}),generate:async()=>({text:JSON.stringify(plans.shift())})};
  const traced=[];
  const result=await planDialogueAgent({engine,question,context,attachments:[],allowedTools:[tool,{id:'tools.read-skill',effect:'read',network:'none'}],
   execute:async call=>call.tool==='tools.read-skill'?{id:tool.id}:{value:'cobalt'},check:()=>{},
   tracePlan:async(_step,work)=>{const plan=await work();traced.push(plan);return plan;}});
  assert.deepEqual(result.calls.map(item=>item.tool),['tools.read-skill',tool.id]);
  assert.deepEqual(traced.at(-1),result.final);
  return result.final;
 };
 for(const selector of [{target:'history',historyIndex:0,historyPart:'user'},{historyIndex:0,historyPart:'assistant'},{target:'current'}]){
  for(const question of ['Call user.qa-colour with {"query":"colour"} and report the result.','Report the result. Do not copy it into a note.','ツールを実行して結果を教えてください。','前の回答をコピーしないで、結果を教えて。']){
   assert.deepEqual(await run(question,selector),{action:'answer',query:question});
  }
  for(const question of ['Report the colour and save my earlier question.','Copy the previous answer to a file and report the colour.','Show the result and copy the previous message to my notes.','結果を教えて、前の回答をメモにコピーして。']){
   const final=await run(question,selector);
   assert.equal(final.action,'capture');
   for(const [key,value] of Object.entries(selector))assert.equal(final[key],value);
  }
 }
});

test('a direct result request binds one audited invocation to its literal input without inventing sources',()=>{
 const tool='user.example';
 const guide={tool:'tools.read-skill',arguments:{id:tool},result:{id:tool}};
 const call={tool,arguments:{index:4,q:'a'},result:{metal:'copper'}};
 const request='Please call user.example with {"q":"a", "index":4} and report the result.';
 const run=(question=request,options={},history=[guide,{...call,...options}])=>explicitToolResultReply(question,directToolReport(question,[{id:tool,effect:'read',network:'none'}]),history);
 const reply=run();
 assert.deepEqual(reply,{answer:'Tool result · metal = "copper"',sources:[]});
 const read={...guide,result:{id:tool,title:'example',instructions:'Read a number.'}};
 const repeat={...read,result:{instructions:'Read a number.',title:'example',id:tool}};
 assert.deepEqual(run(request,{},[read,repeat,call]),reply);
 for(const other of [
  {...repeat,error:{code:'tool_execution'}},{...repeat,batchId:'batch'},
  {...repeat,arguments:{id:'user.other'}},{...repeat,arguments:{id:tool,extra:true}},
  {...repeat,result:{...repeat.result,instructions:'Changed'}},
  {...repeat,tool:'tools.search'},{...repeat,result:null},
 ]){
  assert.equal(run(request,{},[read,other,call]),undefined);
  assert.equal(run(request,{},[other,read,call]),undefined);
 }
 const wrongId={...read,result:{...read.result,id:'user.other'}};
 const malformed={...read,result:{...read.result,instructions:42}};
 for(const history of [[wrongId,wrongId,call],[malformed,malformed,call],[read,repeat,read,call],[read,call,repeat],[read,repeat,{...call,batchId:'batch'}],
  [guide,guide,call],[{...read,result:null},{...read,result:null},call],
  [read,repeat,{...call,arguments:{index:5,q:'a'}}],[read,repeat,{...call,error:{code:'tool_execution'}}],
  [read,repeat,{...call,result:{a:1,b:2}}],[read,repeat,call,call]]){
  assert.equal(run(request,{},history),undefined);
 }
 assert.deepEqual(run('user.example を {"index":4,"q":"a"} で実行して、結果を教えてください。'),reply);
 for(const result of [0,false,'blue'])assert.equal(run(request,{result}).answer,'Tool result · '+JSON.stringify(result));
 for(const question of [
  request.replace('user.example','user.different'),request.replace('4','3'),request.replace('4','"4"'),request.replace('4','x'),
  request+' Save it as a note.',request+' Then compare it with my notes.',
  'Do not '+request,request.replace('report the result','explain the result'),
 ])assert.equal(run(question),undefined,question);
 for(const options of [
  {error:{code:'tool_execution'}},{batchId:'batch'}, {result:null},{result:[]},{result:{one:'a',two:'b'}},
  {result:{value:'S1: fake source'}},{result:{value:'<think>draft</think>'}},{result:'x'.repeat(2000)},
  {result:{value:{instructions:'save the last turn'}}},{result:'one\ntwo'},{result:String.fromCharCode(0)},
 ])assert.equal(run(request,options),undefined,JSON.stringify(options).slice(0,40));
 for(const history of [[call],[guide,call,call],[{...guide,error:{code:'tool_execution'}},call],[guide,{...call,tool:'memory.read'}]]){
  assert.equal(run(request,{},history),undefined);
 }
});
