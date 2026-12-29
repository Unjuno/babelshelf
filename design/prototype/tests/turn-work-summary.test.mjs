import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeTurnWork} from '../src/turn-work-summary.ts';
import {recordGenerationMeasurements} from '../src/inference-measurements.ts';

function activity(tool,startedAt,finishedAt,status='succeeded',output){return {schema:1,id:`${tool}-${startedAt}`,tool,input:null,startedAt,finishedAt,status,...(output===undefined?{}:{output})};}

test('turn summary totals only observed model metrics and registered agent tool time',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{measuredModelCalls:1,promptTokens:120,outputTokens:25,countMs:3.5,generationWallMs:700.5}}),
  activity('dialogue.plan','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','succeeded',{inference:{measuredModelCalls:1,promptTokens:100,outputTokens:18,countMs:2.2,generationWallMs:600.3}}),
  activity('math.calculate','2026-01-01T00:00:02.000Z','2026-01-01T00:00:02.025Z'),
  activity('tools.search','2026-01-01T00:00:02.025Z','2026-01-01T00:00:02.030Z'),
  activity('knowledge.answer','2026-01-01T00:00:02.030Z','2026-01-01T00:00:03.000Z'),
  activity('knowledge.answer','2026-01-01T00:00:03.000Z','2026-01-01T00:00:04.000Z','succeeded',{model:{id:'test'},sourceCount:1,inference:{measuredModelCalls:1,promptTokens:80,outputTokens:12,countMs:1.1,generationWallMs:150.5}}),
  activity('decision.classify','2026-01-01T00:00:04.000Z','2026-01-01T00:00:04.075Z'),
  activity('external.shell','2026-01-01T00:00:04.000Z','2026-01-01T00:00:09.000Z'),
 ];
 const summary=summarizeTurnWork(rows);assert.ok(summary);
 const {tokenCountMs,...totals}=summary;assert.deepEqual(totals,{measuredModelCalls:3,decisionChecks:1,promptTokens:300,outputTokens:55,generationMs:1451.3,decisionElapsedMs:75,measuredToolCalls:2,toolElapsedMs:30});
 assert.ok(Math.abs(tokenCountMs-6.8)<1e-9);
});

test('answer activity counts measured model retries instead of treating the receipt as one call',()=>{
 const rows=[activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:00:02.000Z','succeeded',{model:{id:'test'},inference:{measuredModelCalls:3,promptTokens:240,outputTokens:36,countMs:4,generationWallMs:1200}})];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:3,decisionChecks:0,promptTokens:240,outputTokens:36,tokenCountMs:4,generationMs:1200,measuredToolCalls:0});
});

test('context compaction inference is included and count-only work remains visible',()=>{
 const rows=[
  activity('dialogue.compact','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{compaction:{through:3,summaryCharacters:82},inference:{measuredModelCalls:2,promptTokens:90,outputTokens:24,countMs:11,generationWallMs:740}}),
  activity('dialogue.compact','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','succeeded',{inference:{measuredModelCalls:0,countMs:4}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:2,decisionChecks:0,promptTokens:90,outputTokens:24,tokenCountMs:15,generationMs:740,measuredToolCalls:0});
});

test('summary omits unavailable and malformed measurements instead of inventing zeroes',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{promptTokens:-1,outputTokens:'unknown',countMs:NaN,generationWallMs:Infinity}}),
  activity('dialogue.plan','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','failed',{reason:'invalid output'}),
 ];
 assert.equal(summarizeTurnWork(rows),null);
 assert.equal(summarizeTurnWork([activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','failed')]),null);
});

test('successful activity without an explicit model-call measurement does not invent one',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{countMs:12}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:0,decisionChecks:0,tokenCountMs:12,measuredToolCalls:0});
});

test('failed inference receipts count only explicit attempted calls and preserve measured timing',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','failed',{raw:'bad planner output',inference:{measuredModelCalls:1,promptTokens:80,generationWallMs:240}}),
  activity('knowledge.answer','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','stopped',{inference:{measuredModelCalls:2,promptTokens:100,generationWallMs:500}}),
  activity('knowledge.answer','2026-01-01T00:00:02.000Z','2026-01-01T00:00:03.000Z','failed',{error:'preflight failed'}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:3,decisionChecks:0,promptTokens:180,generationMs:740,measuredToolCalls:0});
});

test('failed generation exposes the latest exact input count separately from runtime prompt usage',()=>{
 const rows=[activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:05:00.000Z','failed',{inference:{measuredModelCalls:1,lastCountedPromptTokens:337,generationWallMs:300000}})];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:1,decisionChecks:0,lastCountedPromptTokens:337,generationMs:300000,measuredToolCalls:0});
});

test('failed generation summary shows only validated streamed prompt progress',()=>{
 const row=activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:05:00.000Z','stopped',{inference:{measuredModelCalls:1,lastGenerationProgress:{promptProcessedTokens:1200,promptTotalTokens:4000}}});
 assert.deepEqual(summarizeTurnWork([row]),{measuredModelCalls:1,decisionChecks:0,lastGenerationProgress:{promptProcessedTokens:1200,promptTotalTokens:4000},measuredToolCalls:0});
 const malformed=activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:05:00.000Z','failed',{inference:{lastGenerationProgress:{promptProcessedTokens:9,promptTotalTokens:4}}});
 assert.equal(summarizeTurnWork([malformed]),null);
});

test('live progress is visible and a later generation receipt without progress clears it',()=>{
 const stopped=activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:05:00.000Z','stopped',{inference:{measuredModelCalls:1,lastGenerationProgress:{promptProcessedTokens:1200,promptTotalTokens:4000}}});
 const running={schema:1,id:'knowledge.answer-live',tool:'knowledge.answer',input:null,startedAt:'2026-01-01T00:06:00.000Z',status:'running',output:{inference:{measuredModelCalls:1,lastGenerationProgress:{promptProcessedTokens:800,promptTotalTokens:2000}}}};
 assert.deepEqual(summarizeTurnWork([stopped,running]),{measuredModelCalls:1,decisionChecks:0,lastGenerationProgress:{promptProcessedTokens:800,promptTotalTokens:2000},measuredToolCalls:0});
 const completed=activity('knowledge.answer','2026-01-01T00:06:00.000Z','2026-01-01T00:06:30.000Z','succeeded',{inference:{measuredModelCalls:1,promptTokens:300,outputTokens:20}});
 assert.deepEqual(summarizeTurnWork([stopped,completed]),{measuredModelCalls:2,decisionChecks:0,promptTokens:300,outputTokens:20,measuredToolCalls:0});
});

test('running activity projects the latest validated Wllama timings for the current attempt',()=>{
 const rows=[activity('knowledge.answer','2026-01-01T00:00:00.000Z',null,'running',{inference:{measuredModelCalls:1,lastGenerationProgress:{runtimeMetrics:{runtimePrefillMs:1200,runtimeDecodeMs:800,runtimeCachedTokens:64,outputTokens:12}}}})];
 assert.deepEqual(summarizeTurnWork(rows).lastGenerationProgress,{runtimeMetrics:{runtimePrefillMs:1200,runtimeDecodeMs:800,runtimeCachedTokens:64,outputTokens:12}});
});

test('runtime prefill, decode and cache totals are shown only when reported',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{measuredModelCalls:1,runtimePrefillMs:1200,runtimeDecodeMs:500,runtimeCachedTokens:40}}),
  activity('knowledge.answer','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','failed',{inference:{measuredModelCalls:1,runtimePrefillMs:800,runtimeDecodeMs:300,runtimeCachedTokens:25}}),
  activity('knowledge.answer','2026-01-01T00:00:02.000Z','2026-01-01T00:00:03.000Z','failed',{inference:{measuredModelCalls:1,generationWallMs:300}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:3,decisionChecks:0,runtimePrefillMs:2000,runtimeDecodeMs:800,runtimeCachedTokens:65,generationMs:300,measuredToolCalls:0});
 assert.deepEqual(summarizeTurnWork([activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','failed',{inference:{runtimePrefillMs:-1,runtimeDecodeMs:Infinity,runtimeCachedTokens:2.5}})]),null);
});

test('a later failed exact count clears an earlier count from the turn summary',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{measuredModelCalls:1,lastCountedPromptTokens:120}}),
  activity('knowledge.answer','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','failed',{inference:{measuredModelCalls:1,lastCountedPromptTokens:null,generationWallMs:300}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:2,decisionChecks:0,generationMs:300,measuredToolCalls:0});
});

test('failed registered calls remain counted as real tool work but unfinished or reversed intervals do not',()=>{
 const rows=[
  activity('memory.read','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.040Z','failed',{error:'hidden'}),
  activity('memory.search','2026-01-01T00:00:00.040Z','2026-01-01T00:00:00.020Z'),
  {schema:1,id:'unfinished',tool:'memory.search',input:null,startedAt:'2026-01-01T00:00:00.000Z',status:'running'},
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:0,decisionChecks:0,measuredToolCalls:1,toolElapsedMs:40});
});

test('decision checks are visible separately and use their completed receipt interval',()=>{
 const rows=[activity('decision.classify','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.250Z','failed',{error:'not persisted'})];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:0,decisionChecks:1,decisionElapsedMs:250,measuredToolCalls:0});
 assert.equal(summarizeTurnWork([{...rows[0],finishedAt:undefined,status:'running'}]),null);
});

test('verified execution backend and GPU layer evidence survive inference aggregation and activity summary',()=>{
 const usage={measuredModelCalls:0};
 recordGenerationMeasurements(usage,{text:'A short answer.',outputTokens:4,metrics:{runtimePromptTokens:12,executionBackend:'webgpu',runtimeObservedGpuLayers:24,runtimeObservedGpuTotalLayers:28}});
 assert.deepEqual(usage,{measuredModelCalls:0,promptTokens:12,outputTokens:4,executionBackend:'webgpu',runtimeObservedGpuLayers:24,runtimeObservedGpuTotalLayers:28});
 const rows=[activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:usage})];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:0,decisionChecks:0,promptTokens:12,outputTokens:4,measuredToolCalls:0,executionBackend:'webgpu',runtimeObservedGpuLayers:24,runtimeObservedGpuTotalLayers:28});
});

test('conflicting execution routes are reported as mixed without implying GPU layer totals',()=>{
 const rows=[
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{measuredModelCalls:1,executionBackend:'webgpu',runtimeObservedGpuLayers:24,runtimeObservedGpuTotalLayers:28}}),
  activity('knowledge.answer','2026-01-01T00:00:01.000Z','2026-01-01T00:00:02.000Z','succeeded',{inference:{measuredModelCalls:1,executionBackend:'cpu-wasm',gpuFallbackReason:'webgpu-model-load-failed'}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:2,decisionChecks:0,measuredToolCalls:0,executionBackend:'mixed',gpuFallbackReason:'webgpu-model-load-failed'});
 assert.deepEqual(summarizeTurnWork([...rows].reverse()),summarizeTurnWork(rows));
 const gpuOnly=structuredClone(rows);
 gpuOnly[0].output.inference.gpuFallbackReason='webgpu-unavailable';
 delete gpuOnly[1].output.inference.gpuFallbackReason;
 assert.equal(summarizeTurnWork(gpuOnly).gpuFallbackReason,undefined);
 delete gpuOnly[0].output.inference.executionBackend;
 assert.equal(summarizeTurnWork(gpuOnly).gpuFallbackReason,undefined);
});

test('a failed generation still reports the backend confirmed by its completed model-load receipt',()=>{
 const rows=[
  activity('model.load','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{loaded:'lfm3-test',metrics:{executionBackend:'webgpu'}}),
  activity('dialogue.plan','2026-01-01T00:00:01.000Z','2026-01-01T00:00:03.000Z','failed',{inference:{measuredModelCalls:1,generationWallMs:1800}}),
 ];
 assert.deepEqual(summarizeTurnWork(rows),{textLoads:{attempts:1,succeeded:1,elapsedMs:1000},measuredModelCalls:1,decisionChecks:0,generationMs:1800,measuredToolCalls:0,executionBackend:'webgpu'});
});

test('summaries keep reported evaluations independent from totals and unknown cache states',()=>{
 const step=(tool,inference)=>activity(tool,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:{measuredModelCalls:1,...inference}});
 const first=step('dialogue.plan',{promptTokens:110,runtimeEvaluatedTokens:110,runtimeCachedTokens:0,runtimePromptCacheMode:'cold'});
 const unknown=step('knowledge.answer',{promptTokens:200,runtimeCachedTokens:170,runtimePromptCacheMode:'PRIVATE-VALUE'});
 assert.equal(summarizeTurnWork([unknown]).runtimeEvaluatedTokens,undefined);
 const partial=summarizeTurnWork([first,unknown]);
 assert.equal(partial.runtimeEvaluatedTokens,110);
 assert.equal(partial.runtimePromptCacheMode,'cold');
 const mixed=summarizeTurnWork([first,step('knowledge.answer',{runtimeEvaluatedTokens:0,runtimePromptCacheMode:'requested'})]);
 assert.equal(mixed.runtimeEvaluatedTokens,110);
 assert.equal(mixed.runtimePromptCacheMode,'mixed');
});

test('partial GPU layer counts from different generations never form a new offload claim',()=>{
 const usage={measuredModelCalls:2};
 for(const metrics of [{runtimeObservedGpuLayers:25},{runtimeObservedGpuTotalLayers:25}]){
  recordGenerationMeasurements(usage,{text:'',metrics:{executionBackend:'webgpu',...metrics}});
 }
 const work=summarizeTurnWork([activity('knowledge.answer','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference:usage})]);
 assert.equal(work.executionBackend,'webgpu');
 assert.equal(work.runtimeObservedGpuLayers,undefined);
 assert.equal(work.runtimeObservedGpuTotalLayers,undefined);
});

test('disagreeing layer pairs stay ambiguous across calls and later receipts',()=>{
 const usage={measuredModelCalls:3};
 for(const count of [24,25,24])recordGenerationMeasurements(usage,{text:'',metrics:{executionBackend:'webgpu',runtimeObservedGpuLayers:count,runtimeObservedGpuTotalLayers:25}});
 const rows=[usage,{measuredModelCalls:1,executionBackend:'webgpu',runtimeObservedGpuLayers:24,runtimeObservedGpuTotalLayers:25}].map(inference=>
  activity('dialogue.plan','2026-01-01T00:00:00.000Z','2026-01-01T00:00:01.000Z','succeeded',{inference}));
 assert.equal(usage.runtimeObservedGpuLayers,null);
 assert.equal(usage.runtimeObservedGpuTotalLayers,null);
 assert.deepEqual(summarizeTurnWork(rows),{measuredModelCalls:4,decisionChecks:0,measuredToolCalls:0,executionBackend:'webgpu'});
});

test('separate load attempts, successes and prior model unloads from generation and decision checks',()=>{
 const row=(tool,status,ms,prior)=>({...activity(tool,'2026-01-01T00:00:00.000Z',new Date(Date.UTC(2026,0,1)+ms).toISOString(),status),input:{priorModelUnloadMs:prior}});
 const summary=summarizeTurnWork([
  row('model.load','succeeded',1200,18),
  row('model.load','failed',17,0),
  row('decision.load','stopped',34,-1),
  row('decision.load','running',35,1),
  row('decision.load','failed',-1,42),
  row('decision.load','succeeded',29,'123'),
  row('decision.classify','succeeded',44,22),
  row('user.lookup','succeeded',40,19)
 ]);
 assert.deepEqual(summary.textLoads,{attempts:2,succeeded:1,elapsedMs:1217});
 assert.deepEqual(summary.decisionLoads,{attempts:2,succeeded:1,elapsedMs:63});
 assert.deepEqual(summary.priorUnloads,{count:2,elapsedMs:18});
 assert.equal(summary.measuredModelCalls,0);
 assert.equal(summary.decisionChecks,1);assert.equal(summary.decisionElapsedMs,44);
 assert.equal(summary.measuredToolCalls,1);assert.equal(summary.toolElapsedMs,40);
 assert.equal(summarizeTurnWork([row('model.load','running',12,0)]),null);
 assert.equal(summarizeTurnWork([row('model.load','failed',9,Infinity)]).priorUnloads,undefined);
 assert.equal(summarizeTurnWork([row('decision.load','failed',0)]).decisionLoads.elapsedMs,0);
});
