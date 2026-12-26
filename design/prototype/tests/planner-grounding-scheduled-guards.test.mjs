import test from 'node:test';
import assert from 'node:assert/strict';
import {planDialogue} from '../src/dialogue-planner.ts';
import {groundedAnswer} from '../src/grounded-answer.ts';
import {executeScheduledAnswer,ScheduleAnswerError} from '../src/scheduled-answer.ts';
import {focusExcerpt,compactDialogue} from '../src/conversation.ts';
import {createWebSnapshot,createWebCitation} from '../src/web-evidence.ts';
import {createNote} from '../../../dist/core.js';

test('dialogue-planner preserves non-colliding Web labels when earlier Memory history is compacted',async()=>{
 let countCalls=0,capturedTools=null;
 const mem1={noteId:'n1',revision:1,start:0,end:5,quote:'alpha',title:'N1'};
 const mem2={noteId:'n2',revision:1,start:0,end:4,quote:'beta',title:'N2'};
 const snap=createWebSnapshot({id:crypto.randomUUID(),sessionId:crypto.randomUUID(),provider:'RustXNG',url:'https://example.com/a',title:'Example',retrievedAt:new Date().toISOString(),text:'web body text'});
 const engine={
  id:'test-model',
  label:'Test',
  plannerProtocol:'native-tool-calls',
  manifest:{id:'test-model',contextTokens:2000,maxOutputTokens:512},
  count:async()=>{
   countCalls++;
   // First count overflows context; after compacting history[0], second count fits
   return {prompt_tokens:countCalls===1?1950:500};
  },
  generate:async(_messages, _max, format)=>{
   capturedTools=format.tools;
   return {text:JSON.stringify({action:'answer',query:'compare',reply:{answer:'done',sources:['S2','S3']}}),finishReason:'stop'};
  }
 };
 await planDialogue(
  engine,
  'compare',
  {summary:'',recent:[],refs:[],turnCount:0},
  [],
  {
   allowedTools:[{id:'memory.search',effect:'read',network:'none',description:'s',inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query']}},{id:'web.search',effect:'external',network:'explicit-online',description:'w',inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query']}}],
   history:[
    {tool:'memory.search',arguments:{query:'a'},result:[mem1]},
    {tool:'memory.search',arguments:{query:'b'},result:[mem2]},
    {tool:'web.search',arguments:{query:'w'},result:{provider:'RustXNG',retrievedAt:snap.retrievedAt,results:[{title:'Example',url:snap.url,snippet:'s',rawContentStatus:'ok',rawContentTruncated:false,pageText:'web body text'}]}}
   ],
   observedWebSources:new Map([[2,[snap]]]),
   replyStyle:'concise'
  }
 );
 const finishTool=capturedTools.find(t=>t.function.name==='finish_answer');
 const enumValues=finishTool.function.parameters.properties.reply.properties.sources.items.enum;
 assert.equal(new Set(enumValues).size,enumValues.length,'source labels must never collide');
 assert.ok(enumValues.includes('S2'));
 assert.ok(enumValues.includes('S3'));
});

test('dialogue-planner notifies onInference when engine.count fails',async()=>{
 let reported=null;
 const engine={
  id:'test-model',
  label:'Test',
  plannerProtocol:'json-actions',
  manifest:{id:'test-model',contextTokens:4096,maxOutputTokens:512},
  count:async()=>{throw Error('count boom');},
  generate:async()=>{throw Error('unused');}
 };
 await assert.rejects(()=>planDialogue(engine,'What does my project note say?',{summary:'',recent:[],refs:[],turnCount:0},[],{allowedTools:[],history:[],onInference:m=>{reported=m;}}),/count boom/);
 assert.ok(reported&&typeof reported.countMs==='number'&&reported.countMs>=0);
});

test('groundedAnswer accepts web-only terminal reply when Memory hits also exist and strips webSources on insufficient_evidence',async()=>{
 const snap=createWebSnapshot({id:crypto.randomUUID(),sessionId:crypto.randomUUID(),provider:'RustXNG',url:'https://example.com/a',title:'Example',retrievedAt:new Date().toISOString(),text:'Water level is 42 liters.'});
 const webCitation=createWebCitation(snap,{start:0,end:25});
 const note=createNote({path:'inbox/n1.md',title:'N1',body:'other'});
 const store={all:async()=>[note]};
 const engine={
  id:'test-model',
  label:'Test',
  plannerProtocol:'native-tool-calls',
  manifest:{models:[{id:'test-model',revision:'r1'}],runtime:{revision:'rt1'},contextTokens:4096,maxOutputTokens:512},
  count:async()=>({prompt_tokens:100}),
  generate:async()=>({text:'unused'})
 };
 // Memory has hits, but model cites only webSources
 const res=await groundedAnswer({store,engine},{
  model:'test-model',
  question:'What is the water level?',
  query:'water level',
  mode:'answer',
  check:()=>{},
  scope:{kind:'knowledge'},
  toolEvidence:{used:true,refs:[{noteId:note.id,revision:1,start:0,end:5,quote:'other'}],webSnapshots:[snap]},
  reply:{answer:'The water level is 42 liters.',sources:[],webSources:[webCitation]}
 });
 assert.equal(res.answer,'The water level is 42 liters.');
 assert.equal(res.webSources?.length,1);

 // insufficient_evidence must not return webSources
 const insuff=await groundedAnswer({store,engine},{
  model:'test-model',
  question:'What is the water level?',
  query:'water level',
  mode:'answer',
  check:()=>{},
  scope:{kind:'knowledge'},
  toolEvidence:{used:true,refs:[],webSnapshots:[snap]},
  reply:{answer:'Not enough information.',sources:[],webSources:[webCitation],status:'insufficient_evidence'}
 });
 assert.equal(insuff.status,'insufficient_evidence');
 assert.equal(insuff.webSources,undefined);
});

test('scheduled-answer enforces minimum context budget, retries once on outputLimited, and wraps capture/calc errors in ScheduleAnswerError',async()=>{
 let gen=0;
 const engine={
  loaded:'m1',
  manifest:{models:[{id:'m1',revision:'r1'}],runtime:{revision:'rt1'},contextTokens:500,maxOutputTokens:256},
  count:async()=>({prompt_tokens:100}),
  generate:async()=>{
   gen++;
   if(gen===1)return {text:'truncated...',finishReason:'length'};
   return {text:'42',finishReason:'stop'};
  }
 };
 const res=await executeScheduledAnswer(
  {store:{},models:{text:async()=>engine}},
  {prompt:'What is the capital of France?',model:'m1',signal:new AbortController().signal,replyStyle:'concise',userGuidance:''}
 );
 assert.equal(gen,2);
 assert.equal(res.answer,'42');

 // Tiny remaining budget (< 128) fails with context limit ScheduleAnswerError
 const tightEngine={...engine,count:async()=>({prompt_tokens:450})};
 await assert.rejects(
  ()=>executeScheduledAnswer({store:{},models:{text:async()=>tightEngine}},{prompt:'What is the capital of France?',model:'m1',signal:new AbortController().signal,replyStyle:'concise',userGuidance:''}),
  err=>err instanceof ScheduleAnswerError&&/context limit/i.test(err.message)
 );

 // capture request throws ScheduleAnswerError
 await assert.rejects(
  ()=>executeScheduledAnswer({store:{},models:{text:async()=>engine}},{prompt:'Save note: hello',model:'m1',signal:new AbortController().signal,replyStyle:'concise',userGuidance:''}),
  err=>err instanceof ScheduleAnswerError
 );
});

test('conversation focusExcerpt clamps tiny limits safely and compactDialogue validates split prompt_tokens',async()=>{
 const excerpt=focusExcerpt('😀hello','hello',1);
 assert.ok(excerpt.quote.length>=1);
 assert.ok(!/[\uD800-\uDBFF]$/.test(excerpt.quote));

 let call=0;
 const engine={
  manifest:{contextTokens:1000},
  count:async()=>{
   call++;
   if(call===1)return {prompt_tokens:10};
   if(call<=4)return {prompt_tokens:1200};
   return {prompt_tokens:-1};
  },
  generate:async()=>({text:'summary'})
 };
 const state={schema:1,revision:1,turns:[{id:'t1',user:'x'.repeat(500),answer:'y'.repeat(500)}]};
 await assert.rejects(()=>compactDialogue(state,engine,'hi'),/Invalid token count/);
});

test('a planner interruption reports one bounded snapshot without replacing the counted prompt length',async()=>{
 const {TurnInferenceBudgetError}=await import('../src/turn-inference-budget.ts');
 for(const cause of ['time','stop','worker','prefill','native-prefill']){
  const observed=[];
  const timeout=new TurnInferenceBudgetError('time',{outputTokens:6,runtimeDecodeMs:820,executionBackend:'cpu-wasm',private:'omit'});
  const engine={
   manifest:{contextTokens:4096,maxOutputTokens:512},count:async()=>({prompt_tokens:123}),
   generate:async(_messages,_max,_format,_preview,progress)=>{
    progress?.({promptProcessedTokens:64,promptTotalTokens:123,private:'omit'});
    if(cause==='native-prefill')progress?.({runtimeMetrics:{runtimePromptTokens:64,runtimeCachedTokens:0,runtimePrefillMs:34.67,outputTokens:0}});
    else if(cause!=='prefill'){
     progress?.({runtimeMetrics:{runtimePromptTokens:122,runtimePrefillMs:460,runtimeCachedTokens:16,outputTokens:3,private:'omit'}});
     progress?.({runtimeMetrics:{runtimeDecodeMs:580,outputTokens:5}});
     progress?.({runtimeMetrics:{outputTokens:1.5,runtimeCachedTokens:NaN,private:'omit'}});
    }
    if(cause==='time')throw timeout;
    throw Error(cause==='worker'?'worker failed':'Stopped');
   }
  };
  await assert.rejects(planDialogue(engine,'What does my project note say?',{summary:'',recent:[],refs:[],turnCount:0},[],{allowedTools:[],history:[],onInference:value=>observed.push(value)}),
   error=>cause==='time'?error===timeout:cause==='worker'?/worker failed/.test(error.message):error.message==='Stopped');
  assert.equal(observed.length,1);
  const [receipt]=observed;
  assert.equal(receipt.measuredModelCalls,1);assert.equal(receipt.promptTokens,123);
  assert.ok(Number.isFinite(receipt.generationWallMs));assert.equal(JSON.stringify(receipt).includes('omit'),false);
  if(cause==='prefill'||cause==='native-prefill'){
   assert.deepEqual(receipt.lastGenerationProgress,{promptProcessedTokens:64,promptTotalTokens:123});
   assert.equal(receipt.outputTokens,cause==='prefill'?undefined:0);continue;
  }
  assert.equal(receipt.runtimePromptTokens,122);
  assert.equal(receipt.runtimePrefillMs,460);assert.equal(receipt.runtimeCachedTokens,16);
  assert.equal(receipt.runtimeDecodeMs,cause==='time'?820:580);
  assert.equal(receipt.outputTokens,cause==='time'?6:5);
  assert.equal(receipt.executionBackend,cause==='time'?'cpu-wasm':undefined);
  assert.equal(receipt.lastGenerationProgress,undefined);
 }
});

test('a failing planner measurement callback cannot mask a stop or replace an answer',async()=>{
 const base={manifest:{contextTokens:4096,maxOutputTokens:512},count:async()=>({prompt_tokens:100})};
 const plan=generate=>planDialogue({...base,generate},'What does my project note say?',{summary:'',recent:[],refs:[],turnCount:0},[],{allowedTools:[],history:[],onInference(){throw Error('observer');}});
 await assert.rejects(plan(async()=>{throw Error('Stopped');}),{message:'Stopped'});
 assert.equal((await plan(async()=>({text:'{"action":"chat","query":""}'}))).action,'chat');
});
