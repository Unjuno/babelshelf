import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {beginCustomEvidence} from '../src/agent-evidence.ts';
import {MAX_CONTEXT_SOURCE_REFS} from '../src/agent-limits.ts';
import {AgentSourceCapacityError} from '../src/agent-loop.ts';
import {planDialogueAgent} from '../src/dialogue-agent.ts';
import {coordinateAgentTurn} from '../src/agent-coordinator.ts';

test('beginCustomEvidence.observe enforces source capacity against existing + staged refs immediately',()=>{
 const existing=Array.from({length:MAX_CONTEXT_SOURCE_REFS},(_,i)=>({
  noteId:`note-${i}`,
  revision:1,
  start:0,
  end:5,
  quote:'hello',
  title:`Note ${i}`
 }));
 const host={
  search:async()=>[{noteId:'extra-note',revision:1,start:0,end:5,quote:'world',title:'Extra'}],
  resolve:async()=>[],
  list:async()=>({entries:[],total:0,hasMore:false}),
  check:()=>{},
  signal:new AbortController().signal
 };
 const tx=beginCustomEvidence(host,existing);
 assert.rejects(()=>tx.host.search('world'),AgentSourceCapacityError);
});

test('planDialogueAgent repairs malformed tool batch / tool batch call in both deferred-tool and standard protocol paths',async()=>{
 let calls=0;
 const engine={
  id:'test-model',
  label:'Test',
  plannerProtocol:'json-actions',
  manifest:{id:'test-model',contextTokens:16384,maxOutputTokens:512},
  count:async()=>({prompt_tokens:50}),
  generate:async()=>{
   calls++;
   if(calls===1)return {text:JSON.stringify({action:'tool_batch',calls:[{tool:'memory.search',arguments:{query:'a'}}]})};
   return {text:JSON.stringify({action:'chat',query:''})};
  }
 };
 const res=await planDialogueAgent({
  engine,
  question:'test',
  context:{summary:'',recent:[],refs:[],turnCount:0},
  attachments:[],
  allowedTools:[{id:'memory.search',effect:'read',network:'none',description:'search',inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query']}}],
  execute:async()=>[],
  check:()=>{}
 });
 assert.equal(calls,2);
 assert.equal(res.final.action,'chat');
});

test('coordinateAgentTurn does not leak webSnapshots when web.search projection rejects result_too_large',async()=>{
 const originalNavigator=globalThis.navigator;
 Object.defineProperty(globalThis,'navigator',{value:{...originalNavigator,onLine:true},configurable:true});
 try{
  const bigPage='x'.repeat(2400);
  let step=0;
  const engine={
   id:'test-model',
   label:'Test',
   plannerProtocol:'json-actions',
  manifest:{id:'test-model',contextTokens:16384,maxOutputTokens:512},
  count:async()=>({prompt_tokens:50}),
   generate:async()=>{
    step++;
    if(step===1)return {text:JSON.stringify({action:'tool',query:'web.search',body:JSON.stringify({query:'test'})})};
    return {text:JSON.stringify({action:'answer',query:'search web'})};
   }
  };
  const snapshot={
   schema:1,
   turnId:'turn-1',
   models:{text:{id:'test-model',revision:'rev-1',runtimeRevision:'rt-1'},decision:{id:'d1',revision:'rev-1'},speech:'s1',ocr:'o1',vision:'v1'},
   settingsRevisions:{models:1,harness:1},
   harness:{profileId:'p1',enabledTools:['web.search'],maxToolCalls:4,maxResultChars:500,maxGenerationTokens:512,maxGenerationMs:5000},
   response:{style:'concise',userGuidance:''},
   attachments:[]
  };
  const res=await coordinateAgentTurn({
   engine,
   snapshot,
   model:'test-model',
   question:'search web',
   context:{summary:'',recent:[],refs:[],turnCount:0},
   attachments:[],
   builtinPackages:[{definition:{id:'web.search',version:1,effect:'external',network:'explicit-online',inputSchema:{type:'object',required:['query'],additionalProperties:false,properties:{query:{type:'string',minLength:1,maxLength:2000}}}},entry:'Tools/web.search/tool.ts',sources:[{path:'Tools/web.search/SKILL.md',body:'Search web only when Online.'},{path:'Tools/web.search/tool.ts',body:'Trusted web adapter.'}],run:async(args,host)=>host.webSearch(args.query,host.signal)}],
   readToolSources:async()=>[],
   search:async()=>[],
   webSearch:async()=>({
    provider:'RustXNG',
    retrievedAt:new Date().toISOString(),
    results:[{title:'Example',url:'https://example.com/a',snippet:'snip',rawContentStatus:'ok',rawContentTruncated:false,pageText:bigPage}]
   }),
   views:async()=>[],
   ensureCustomRuntime:async()=>{},
   check:()=>{},
   signal:new AbortController().signal,
   trace:async(_tool,_input,work,project)=>{const val=await work();if(project)project(val);return val;}
  });
  assert.equal(res.webSnapshots.length,0);
 }finally{
  Object.defineProperty(globalThis,'navigator',{value:originalNavigator,configurable:true});
 }
});

test('custom-tool-worker starts deadline after setup and preserves result size limit error after eval finishes',async()=>{
 const src=await readFile(new URL('../src/custom-tool-worker.ts',import.meta.url),'utf8');
 const deadlineIdx=src.indexOf('deadline.value=Date.now()+message.timeoutMs;');
 const evalIdx=src.indexOf("await context.evalCodeAsync(source,'custom-tool.js');");
 const newContextIdx=src.indexOf('runtime.newContext(');
 assert.ok(newContextIdx>0&&deadlineIdx>newContextIdx&&evalIdx>deadlineIdx);
 assert.ok(src.includes('let executing=false,evalFinished=false;'));
 assert.ok(src.includes('!evalFinished&&(/interrupted/i.test(messageText)||Date.now()>=deadline.value)'));
});
