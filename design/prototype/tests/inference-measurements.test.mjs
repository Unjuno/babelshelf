import test from 'node:test';
import assert from 'node:assert/strict';
import {observeInference} from '../src/inference-measurements.ts';
import {createTurnInferenceBudget,TurnInferenceBudgetError} from '../src/turn-inference-budget.ts';

test('failed generation retains the exact input count and elapsed attempt without inventing runtime usage',async()=>{
 const usage={measuredModelCalls:0},snapshots=[];
 const runtime={
  async count(){return {prompt_tokens:337};},
  async generate(){throw Error('Generation stalled');},
 };
 const observed=observeInference(runtime,usage,value=>snapshots.push(value));
 assert.equal((await observed.count([])).prompt_tokens,337);
 await assert.rejects(observed.generate([]),/Generation stalled/);
 assert.equal(usage.measuredModelCalls,1);
 assert.equal(usage.lastCountedPromptTokens,337);
 assert.equal(usage.promptTokens,undefined);
 assert.equal(usage.outputTokens,undefined);
 assert.ok(usage.generationWallMs>=0);
 assert.equal(snapshots.at(-1).lastCountedPromptTokens,337);
 assert.equal('text' in snapshots.at(-1),false);
});

test('a failed token count explicitly invalidates an earlier input count',async()=>{
 const usage={measuredModelCalls:0},runtime={
  async count(messages){if(messages.length)return {prompt_tokens:50};throw Error('count failed');},
  async generate(){throw Error('unused');},
 };
 const observed=observeInference(runtime,usage);
 assert.equal((await observed.count([{}])).prompt_tokens,50);
 await assert.rejects(observed.count([]),/count failed/);
 assert.equal(usage.lastCountedPromptTokens,null);
});

test('failed generation retains only validated live prompt counters and never generated text',async()=>{
 const usage={measuredModelCalls:0},snapshots=[],runtime={async count(){return {prompt_tokens:8};},async generate(_messages,_tokens,_format,_preview,onProgress){onProgress({promptProcessedTokens:4,promptTotalTokens:8});onProgress({promptProcessedTokens:9,promptTotalTokens:8});throw Error('Stopped');}};
 const observed=observeInference(runtime,usage,value=>snapshots.push(value));
 await assert.rejects(observed.generate([],16,'prose'),/Stopped/);
 assert.deepEqual(usage.lastGenerationProgress,{promptProcessedTokens:4,promptTotalTokens:8});
 assert.deepEqual(snapshots.at(-1).lastGenerationProgress,{promptProcessedTokens:4,promptTotalTokens:8});
 assert.equal('text' in snapshots.at(-1),false);
});

test('stopped generation persists the latest cumulative runtime timing snapshot without streamed text',async()=>{
 const usage={measuredModelCalls:0},snapshots=[],runtime={async count(){return {prompt_tokens:100};},async generate(_messages,_tokens,_format,_preview,onProgress){onProgress({promptProcessedTokens:80,promptTotalTokens:100});onProgress({runtimeMetrics:{runtimePromptTokens:100,runtimeCachedTokens:20,runtimePrefillMs:450,outputTokens:3}});onProgress({runtimeMetrics:{runtimeDecodeMs:900,outputTokens:4,private:'drop'}});throw Error('Stopped');}};
 const observed=observeInference(runtime,usage,value=>snapshots.push(value));
 await assert.rejects(observed.generate([],16,'prose'),/Stopped/);
 assert.equal(usage.promptTokens,100);assert.equal(usage.runtimeCachedTokens,20);assert.equal(usage.runtimePrefillMs,450);assert.equal(usage.runtimeDecodeMs,900);assert.equal(usage.outputTokens,4);
 assert.equal(usage.lastGenerationProgress,undefined);assert.equal('text' in snapshots.at(-1),false);assert.equal('private' in snapshots.at(-1),false);
});

test('completed generation removes transient partial counters after recording final metrics',async()=>{
 const usage={measuredModelCalls:0},runtime={async count(){return {prompt_tokens:8};},async generate(_messages,_tokens,_format,_preview,onProgress){onProgress({promptProcessedTokens:8,promptTotalTokens:8});return {text:'done',outputTokens:1,metrics:{runtimePrefillMs:120}};}};
 const observed=observeInference(runtime,usage);await observed.generate([],16,'prose');
 assert.equal(usage.lastGenerationProgress,undefined);assert.equal(usage.runtimePrefillMs,120);assert.equal(usage.outputTokens,1);
});

test('a completed result rejected by the turn budget keeps only sanitized runtime metrics',async()=>{
 const usage={measuredModelCalls:0},snapshots=[];
 const runtime={
  async count(){return {prompt_tokens:420};},
  async generate(){return {text:'private generated text',outputTokens:300,metrics:{runtimePromptTokens:420,runtimePrefillMs:1250,runtimeDecodeMs:800,runtimeCachedTokens:200,executionBackend:'webgpu',privateField:'must not persist'} };},
 };
 const budgeted=createTurnInferenceBudget({maxGenerationTokens:256,maxGenerationMs:null}).wrap(runtime);
 const observed=observeInference(budgeted,usage,value=>snapshots.push(value));
 await assert.rejects(observed.generate([]),error=>{
  assert.ok(error instanceof TurnInferenceBudgetError);
  assert.equal(error.cause,'tokens');
  assert.deepEqual(error.runtimeMetrics,{runtimePromptTokens:420,runtimePrefillMs:1250,runtimeDecodeMs:800,runtimeCachedTokens:200,executionBackend:'webgpu',outputTokens:300});
  return true;
 });
 assert.equal(usage.measuredModelCalls,1);
 assert.equal(usage.promptTokens,420);
 assert.equal(usage.outputTokens,300);
 assert.equal(usage.runtimePrefillMs,1250);
 assert.equal(usage.runtimeDecodeMs,800);
 assert.equal(usage.runtimeCachedTokens,200);
 assert.equal(usage.executionBackend,'webgpu');
 assert.equal(snapshots.at(-1).outputTokens,300);
 assert.equal('text' in snapshots.at(-1),false);
 assert.equal('privateField' in snapshots.at(-1),false);
});

test('a native timing frame before the first token keeps the processed fraction and does not invent output',async()=>{
 for(const budget of [false,true]){
  const usage={measuredModelCalls:0};
  const observed=observeInference({async count(){return {prompt_tokens:4870};},async generate(_messages,_max,_format,_preview,progress){
   progress({promptProcessedTokens:128,promptTotalTokens:4870});
   progress({runtimeMetrics:{runtimePromptTokens:128,runtimeCachedTokens:0,runtimePrefillMs:34.67,outputTokens:0}});
   if(budget)throw new TurnInferenceBudgetError('time',{executionBackend:'webgpu'});
   throw Error('Stopped');
  }},usage);
  await assert.rejects(observed.generate([],1024),budget?/time budget/:/Stopped/);
  assert.deepEqual(usage.lastGenerationProgress,{promptProcessedTokens:128,promptTotalTokens:4870});
  assert.equal(usage.promptTokens,128);assert.equal(usage.outputTokens,0);
  assert.equal(usage.runtimePrefillMs,34.67);assert.equal(usage.runtimeCachedTokens,0);
  assert.equal(usage.executionBackend,budget?'webgpu':undefined);
 }
});

test('Stop retains measured prefill work only once and separates a requested cache lookup from actual reuse',async()=>{
 const usage={measuredModelCalls:0};let attempt=0;
 const runtime=observeInference({generate:async(_messages,_max,_format,_preview,progress)=>{
  if(++attempt===1)return {text:'A',metrics:{runtimeEvaluatedTokens:10,runtimePromptCacheMode:'cold',runtimeCachedTokens:0}};
  progress({runtimeMetrics:{runtimeEvaluatedTokens:21,runtimePromptCacheMode:'requested',runtimeCachedTokens:0}});
  progress({runtimeMetrics:{runtimeEvaluatedTokens:25}});
  throw Error('Stopped');
 }},usage);
 await runtime.generate([],30);
 await assert.rejects(runtime.generate([],30),/Stopped/);
 assert.equal(usage.runtimeEvaluatedTokens,35);
 assert.equal(usage.runtimeCachedTokens,0);
 assert.equal(usage.runtimePromptCacheMode,'mixed');
 assert.equal(usage.promptTokens,undefined);
});

test('late result and streamed execution evidence reach one bounded Activity measurement',async()=>{
 let now=0;
 const usage={measuredModelCalls:0};
 const runtime=createTurnInferenceBudget({maxGenerationTokens:null,maxGenerationMs:1000,now:()=>now}).wrap({
  async generate(_m,_n,_format,_preview,progress){
   progress({runtimeMetrics:{executionBackend:'webgpu',runtimePrefillMs:320,runtimeCachedTokens:64,outputTokens:2}});
   now=1005;
   return {text:'private draft',outputTokens:5,metrics:{runtimeDecodeMs:640,outputTokens:4}};
  },
 });
 await assert.rejects(observeInference(runtime,usage).generate([],32),{cause:'time'});
 assert.equal(usage.measuredModelCalls,1);
 assert.equal(usage.executionBackend,'webgpu');
 assert.equal(usage.runtimePrefillMs,320);
 assert.equal(usage.runtimeDecodeMs,640);
 assert.equal(usage.runtimeCachedTokens,64);
 assert.equal(usage.outputTokens,5);
 assert.equal(usage.lastGenerationProgress,undefined);
 assert.doesNotMatch(JSON.stringify(usage),/private draft/);
});
