import assert from 'node:assert/strict';
import test from 'node:test';
import {isRuntimeGenerationMetrics,isRuntimeExecutionBackend,isRuntimeGpuFallbackReason,safeRuntimeGenerationProgress,safeRuntimeLoadMetrics,safeRuntimeMetrics} from '../src/runtime-metrics-contract.ts';

test('load metrics retain only supported nonnegative counters and enum values',()=>{
 assert.deepEqual(safeRuntimeLoadMetrics({verificationMs:12,importMs:0,totalLoadMs:42,runtimeModuleReused:true,executionBackend:'cpu-wasm',runtimeVariant:'compatibility',gpuFallbackReason:'webgpu-no-layers-offloaded',secret:'private'}),{verificationMs:12,importMs:0,totalLoadMs:42,runtimeModuleReused:true,executionBackend:'cpu-wasm',runtimeVariant:'compatibility',gpuFallbackReason:'webgpu-no-layers-offloaded'});
 assert.deepEqual(safeRuntimeLoadMetrics({verificationMs:-1,importMs:Infinity,totalLoadMs:Number.MAX_SAFE_INTEGER+1,executionBackend:'remote',runtimeVariant:'other',gpuFallbackReason:'raw error'}),undefined);
 assert.equal(safeRuntimeLoadMetrics(null),undefined);
});

test('generation metrics enforce per-field numeric bounds and keep only bounded memory counters',()=>{
 const memoryBefore={rss:100,invalid:-1,'bad key':5},memoryAfter=Object.fromEntries(Array.from({length:18},(_,index)=>[`v${index}`,index]));
 assert.deepEqual(safeRuntimeMetrics({countMs:1.5,outputTokens:6,runtimePromptTokens:9,requestedThreads:4,runtimeObservedGpuLayers:12,runtimeObservedGpuTotalLayers:28,executionBackend:'webgpu',gpuFallbackReason:'webgpu-unavailable',decodePipelineDepth:2,memoryBefore,memoryAfter,privatePrompt:'secret'}),{
  countMs:1.5,outputTokens:6,runtimePromptTokens:9,requestedThreads:4,runtimeObservedGpuLayers:12,runtimeObservedGpuTotalLayers:28,executionBackend:'webgpu',gpuFallbackReason:'webgpu-unavailable',decodePipelineDepth:2,memoryBefore:{rss:100},memoryAfter:Object.fromEntries(Object.entries(memoryAfter).slice(0,16))
 });
 assert.deepEqual(safeRuntimeMetrics({runtimePromptTokens:1.5,requestedThreads:0,runtimeThreads:65,runtimeObservedGpuLayers:1025,generationMs:-1,unknown:4}),undefined);
 assert.equal(safeRuntimeMetrics(undefined),undefined);
});

test('streamed prompt counters require a valid processed/total pair and reject extra data',()=>{
 assert.deepEqual(safeRuntimeGenerationProgress({promptProcessedTokens:0,promptTotalTokens:10,private:'drop'}),{promptProcessedTokens:0,promptTotalTokens:10});
 assert.deepEqual(safeRuntimeGenerationProgress({promptProcessedTokens:10,promptTotalTokens:10}),{promptProcessedTokens:10,promptTotalTokens:10});
 for(const value of [{promptProcessedTokens:-1,promptTotalTokens:10},{promptProcessedTokens:1.5,promptTotalTokens:10},{promptProcessedTokens:11,promptTotalTokens:10},{promptProcessedTokens:1,promptTotalTokens:0},{promptProcessedTokens:1,promptTotalTokens:Infinity},null])assert.equal(safeRuntimeGenerationProgress(value),undefined);
});

test('streamed runtime timings are validated and can arrive without prompt counters',()=>{
 assert.deepEqual(safeRuntimeGenerationProgress({runtimeMetrics:{runtimePrefillMs:12,runtimeDecodeMs:34,runtimeCachedTokens:8,outputTokens:5,executionBackend:'webgpu',private:'drop'}}),{runtimeMetrics:{runtimePrefillMs:12,runtimeDecodeMs:34,runtimeCachedTokens:8,outputTokens:5,executionBackend:'webgpu'}});
 assert.deepEqual(safeRuntimeGenerationProgress({promptProcessedTokens:4,promptTotalTokens:8,runtimeMetrics:{runtimeDecodeMs:40}}),{promptProcessedTokens:4,promptTotalTokens:8,runtimeMetrics:{runtimeDecodeMs:40}});
 assert.equal(safeRuntimeGenerationProgress({runtimeMetrics:{runtimeDecodeMs:-1,private:'drop'}}),undefined);
});

test('runtime route guards accept only canonical backend and fallback enum values',()=>{
 assert.equal(isRuntimeExecutionBackend('webgpu'),true);
 assert.equal(isRuntimeExecutionBackend('cpu-wasm'),true);
 assert.equal(isRuntimeExecutionBackend('mixed'),false);
 assert.equal(isRuntimeExecutionBackend('remote'),false);
 assert.equal(isRuntimeGpuFallbackReason('webgpu-unavailable'),true);
 assert.equal(isRuntimeGpuFallbackReason('webgpu-model-load-failed'),true);
 assert.equal(isRuntimeGpuFallbackReason('webgpu-no-layers-offloaded'),true);
 assert.equal(isRuntimeGpuFallbackReason('mixed'),false);
 assert.equal(isRuntimeGpuFallbackReason('raw error'),false);
});

test('storage rejects partial projections but preserves empty legacy metric maps',()=>{
 const full={runtimeThreads:1,runtimeCachedTokens:0,runtimePrefillMs:0.02,memoryBefore:{heapBytes:0},memoryAfter:{peakBytes:455}};
 for(const sample of [full,{},{memoryBefore:{},memoryAfter:{}},{runtimeThreads:undefined},safeRuntimeMetrics(full)]){
  assert.equal(isRuntimeGenerationMetrics(sample),true);
 }
 for(const sample of [{unknown:undefined},{runtimeCachedTokens:-1},{runtimeDecodeMs:'1'},{runtimeThreads:1.5},
   {memoryAfter:null},{memoryAfter:[]},{memoryBefore:{'bad key':0}},{memoryBefore:{heapBytes:'private'}},
   {memoryBefore:Object.fromEntries(Array.from({length:17},(_,i)=>['m'+i,0]))}]){
  assert.equal(isRuntimeGenerationMetrics({...full,...sample}),false);
 }
});

test('prompt reuse and evaluated-token evidence stay bounded for stored and streamed diagnostics',()=>{
 for(const mode of ['cold','invalidated','disabled','context-window','requested']){
  const runtimeMetrics={runtimePromptCacheMode:mode,runtimeEvaluatedTokens:0};
  assert.equal(isRuntimeGenerationMetrics(runtimeMetrics),true);
  assert.deepEqual(safeRuntimeGenerationProgress({runtimeMetrics}),{runtimeMetrics});
 }
 assert.equal(isRuntimeGenerationMetrics({runtimePromptCacheMode:'mixed'}),false);
 assert.equal(safeRuntimeGenerationProgress({runtimeMetrics:{runtimeEvaluatedTokens:0.4,runtimePromptCacheMode:'PRIVATE'}}),undefined);
 assert.equal(safeRuntimeGenerationProgress({runtimeMetrics:{runtimePromptCacheMode:'cold'}}),undefined,'policy alone is not a progress heartbeat');
});
