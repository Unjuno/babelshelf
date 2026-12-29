import type {GenerationResult,TextRuntime} from './text-inference-contract.ts';
import type {InferenceMeasurements,RuntimeExecutionTotals,RuntimeWorkTotals} from './inference-measurements-contract.ts';
import {isRuntimePromptCacheMode,isRuntimeExecutionBackend,isRuntimeGpuFallbackReason,mergeGenerationProgress,safeRuntimeGenerationProgress,type RuntimeGenerationMetrics,type RuntimeGenerationProgress} from './runtime-metrics-contract.ts';
import {TurnInferenceBudgetError} from './turn-inference-budget.ts';

export function addMeasurement(total:number|undefined,value:unknown,integer=false){
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>Number.MAX_SAFE_INTEGER||integer&&!Number.isSafeInteger(value))return total;
 const next=(total??0)+value;return Number.isFinite(next)&&next<=Number.MAX_SAFE_INTEGER?next:total;
}
/** The same bounded counters roll up within a call sequence and across receipts.
 * Aggregates can carry a mixture of reuse policies. Never infer a hit from a request. */
export function addRuntimeWork(total:RuntimeWorkTotals,metrics:Partial<Record<keyof RuntimeWorkTotals,unknown>>|undefined){
 if(!metrics)return;
 for(const key of ['runtimePrefillMs','runtimeDecodeMs','runtimeEvaluatedTokens','runtimeCachedTokens'] as const){
  const value=addMeasurement(total[key],metrics[key],key==='runtimeCachedTokens'||key==='runtimeEvaluatedTokens');
  if(value!==undefined)total[key]=value;
 }
 const mode=metrics.runtimePromptCacheMode;
 if(isRuntimePromptCacheMode(mode)||mode==='mixed'){
  total.runtimePromptCacheMode=total.runtimePromptCacheMode&&total.runtimePromptCacheMode!==mode?'mixed':mode;
 }
}
/** Merge a single observation or an earlier rollup. Partial layer counts
 * must never combine across different load and generation calls. */
export function addRuntimeExecution(total:RuntimeExecutionTotals,metrics:Partial<Record<keyof RuntimeExecutionTotals,unknown>>|undefined){
 if(!metrics)return;
 const {executionBackend:backend,gpuFallbackReason:fallback,runtimeObservedGpuLayers:layers,runtimeObservedGpuTotalLayers:available}=metrics;
 if(isRuntimeExecutionBackend(backend)||backend==='mixed'){
  total.executionBackend=total.executionBackend&&total.executionBackend!==backend?'mixed':backend;
 }
 // Only a CPU receipt or a previously aggregated mixed route can attest a fallback.
 if((backend==='cpu-wasm'||backend==='mixed')&&(isRuntimeGpuFallbackReason(fallback)||fallback==='mixed')){
  total.gpuFallbackReason=total.gpuFallbackReason&&total.gpuFallbackReason!==fallback?'mixed':fallback;
 }
 if(layers===null||available===null){
  total.runtimeObservedGpuLayers=total.runtimeObservedGpuTotalLayers=null;
  return;
 }
 if(typeof layers!=='number'||typeof available!=='number'||!Number.isSafeInteger(layers)||!Number.isSafeInteger(available)||layers<1||available<layers||available>1024)return;
 if(total.runtimeObservedGpuLayers===undefined){
  total.runtimeObservedGpuLayers=layers;
  total.runtimeObservedGpuTotalLayers=available;
 }else if(total.runtimeObservedGpuLayers!==layers||total.runtimeObservedGpuTotalLayers!==available){
  total.runtimeObservedGpuLayers=total.runtimeObservedGpuTotalLayers=null;
 }
}
/** Aggregate bounded runtime evidence, never model text or raw metadata. */
export function recordGenerationMeasurements(usage:InferenceMeasurements,result:GenerationResult){
 recordGenerationMetrics(usage,result.metrics,result.outputTokens);
}
function recordGenerationMetrics(usage:InferenceMeasurements,metrics:RuntimeGenerationMetrics|undefined,outputTokenCount?:number){
 const promptTokens=addMeasurement(usage.promptTokens,metrics?.runtimePromptTokens,true),outputTokens=addMeasurement(usage.outputTokens,outputTokenCount??metrics?.outputTokens,true),runtimeCountMs=addMeasurement(usage.countMs,metrics?.countMs);
 if(promptTokens!==undefined)usage.promptTokens=promptTokens;if(outputTokens!==undefined)usage.outputTokens=outputTokens;if(runtimeCountMs!==undefined)usage.countMs=runtimeCountMs;
 const ttft=addMeasurement(usage.runtimeTtftMs,metrics?.runtimeTtftMs);
 if(ttft!==undefined)usage.runtimeTtftMs=ttft;
 addRuntimeWork(usage,metrics);
 addRuntimeExecution(usage,metrics);
}
/** Native counters are cumulative. A timeout may include more recent
 * values than the stream. Before decode starts, keep the prefill denominator
 * separately because prompt_n can still be only the first processed batch. */
export function interruptedGenerationMeasurements(progress:RuntimeGenerationProgress|undefined,error:unknown){
 const final=error instanceof TurnInferenceBudgetError?error.runtimeMetrics:undefined;
 const metrics=final||progress?.runtimeMetrics?{...progress?.runtimeMetrics,...final}:undefined;
 const prefill=progress?.promptProcessedTokens!==undefined&&!metrics?.outputTokens
  ?{promptProcessedTokens:progress.promptProcessedTokens,promptTotalTokens:progress.promptTotalTokens}:undefined;
 return {metrics,prefill};
}
/** Capture bounded inference measurements without retaining generated content.
 * Observers receive a cumulative snapshot after each generation call. */
export function observeInference<T extends Pick<TextRuntime,'count'|'generate'>>(runtime:T,usage:InferenceMeasurements,onInference?:(metrics:Readonly<InferenceMeasurements>)=>void):T{
 const notify=()=>{try{onInference?.({...usage});}catch{/* Measurement observers must never change inference results. */}};
 return new Proxy(runtime,{get(target,property){
  if(property==='count'){
   const count=Reflect.get(target,property,target) as TextRuntime['count'];
   return async(...args:Parameters<TextRuntime['count']>)=>{const started=performance.now();try{const result=await count.apply(target,args);usage.lastCountedPromptTokens=Number.isSafeInteger(result?.prompt_tokens)&&result.prompt_tokens>=0?result.prompt_tokens:null;return result;}catch(error){usage.lastCountedPromptTokens=null;throw error;}finally{usage.countMs=addMeasurement(usage.countMs,performance.now()-started);}};
  }
  if(property==='generate'){
   const generate=Reflect.get(target,property,target) as TextRuntime['generate'];
   return async(...args:Parameters<TextRuntime['generate']>)=>{
    const started=performance.now();usage.measuredModelCalls++;delete usage.lastGenerationProgress;
    const onProgress=args[4],callArgs:Parameters<TextRuntime['generate']>=[...args];
    callArgs[4]=(value:unknown)=>{
     const progress=safeRuntimeGenerationProgress(value);if(!progress)return;
     usage.lastGenerationProgress=mergeGenerationProgress(usage.lastGenerationProgress,progress);
     notify();
     try{if(typeof onProgress==='function')onProgress(progress);}catch{/* Progress observers cannot change inference results. */}
    };
    try{
     const result=await generate.apply(target,callArgs);
     recordGenerationMeasurements(usage,result);
     delete usage.lastGenerationProgress;
     return result;
    }catch(error){
     const {metrics,prefill}=interruptedGenerationMeasurements(usage.lastGenerationProgress,error);
     if(metrics)recordGenerationMetrics(usage,metrics);
     if(prefill)usage.lastGenerationProgress=prefill;else delete usage.lastGenerationProgress;
     throw error;
    }finally{usage.generationWallMs=addMeasurement(usage.generationWallMs,performance.now()-started);notify();}
   };
  }
  return Reflect.get(target,property,target);
 }});
}
