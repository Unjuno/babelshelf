import type {GenerationResult,TextRuntime} from './text-inference-contract.ts';
import type {InferenceMeasurements} from './inference-measurements-contract.ts';
import {isRuntimeExecutionBackend,isRuntimeGpuFallbackReason,safeRuntimeGenerationProgress} from './runtime-metrics-contract.ts';
import type {RuntimeGenerationMetrics} from './runtime-metrics-contract.ts';
import {TurnInferenceBudgetError} from './turn-inference-budget.ts';

export function addMeasurement(total:number|undefined,value:unknown,integer=false){
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>Number.MAX_SAFE_INTEGER||integer&&!Number.isSafeInteger(value))return total;
 const next=(total??0)+value;return Number.isFinite(next)&&next<=Number.MAX_SAFE_INTEGER?next:total;
}
/** Aggregate only numeric runtime evidence, never model text or raw metadata. */
export function recordGenerationMeasurements(usage:InferenceMeasurements,result:GenerationResult){
 recordGenerationMetrics(usage,result.metrics,result.outputTokens);
}
function recordGenerationMetrics(usage:InferenceMeasurements,metrics:RuntimeGenerationMetrics|undefined,outputTokenCount?:number){
 const promptTokens=addMeasurement(usage.promptTokens,metrics?.runtimePromptTokens,true),outputTokens=addMeasurement(usage.outputTokens,outputTokenCount??metrics?.outputTokens,true),runtimeCountMs=addMeasurement(usage.countMs,metrics?.countMs);
 if(promptTokens!==undefined)usage.promptTokens=promptTokens;if(outputTokens!==undefined)usage.outputTokens=outputTokens;if(runtimeCountMs!==undefined)usage.countMs=runtimeCountMs;
 for(const key of ['runtimeTtftMs','runtimePrefillMs','runtimeDecodeMs','runtimeCachedTokens'] as const){
  const total=addMeasurement(usage[key],metrics?.[key],key==='runtimeCachedTokens');
  if(total!==undefined)usage[key]=total;
 }
 const backend=metrics?.executionBackend;
 if(isRuntimeExecutionBackend(backend)){
  if(usage.executionBackend===undefined)usage.executionBackend=backend;
  else if(usage.executionBackend!==backend)usage.executionBackend='mixed';
 }
 const fallback=metrics?.gpuFallbackReason;
 if(isRuntimeGpuFallbackReason(fallback)){
  if(usage.gpuFallbackReason===undefined)usage.gpuFallbackReason=fallback;
  else if(usage.gpuFallbackReason!==fallback)usage.gpuFallbackReason='mixed';
 }
 for(const key of ['runtimeObservedGpuLayers','runtimeObservedGpuTotalLayers'] as const){
  const value=metrics?.[key];if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0)continue;
  if(usage[key]===undefined)usage[key]=value;else if(usage[key]!==value)usage[key]=null;
 }
}
function recordFailedGenerationMeasurements(usage:InferenceMeasurements,error:unknown){
 if(!(error instanceof TurnInferenceBudgetError)||!error.runtimeMetrics)return false;
 recordGenerationMetrics(usage,error.runtimeMetrics,error.runtimeMetrics.outputTokens);
 return true;
}
function recordInterruptedGenerationMeasurements(usage:InferenceMeasurements){
 const metrics=usage.lastGenerationProgress?.runtimeMetrics;
 if(!metrics)return;
 recordGenerationMetrics(usage,metrics);
 delete usage.lastGenerationProgress;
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
    callArgs[4]=(value:unknown)=>{const progress=safeRuntimeGenerationProgress(value);if(!progress)return;const previous=usage.lastGenerationProgress;usage.lastGenerationProgress={...(progress.promptProcessedTokens!==undefined?{promptProcessedTokens:progress.promptProcessedTokens,promptTotalTokens:progress.promptTotalTokens}:previous?.promptProcessedTokens!==undefined?{promptProcessedTokens:previous.promptProcessedTokens,promptTotalTokens:previous.promptTotalTokens}:{}),...(progress.runtimeMetrics||previous?.runtimeMetrics?{runtimeMetrics:{...previous?.runtimeMetrics,...progress.runtimeMetrics}}:{})};notify();try{if(typeof onProgress==='function')onProgress(progress);}catch{/* Progress observers cannot change inference results. */}};
    try{
     const result=await generate.apply(target,callArgs);
     recordGenerationMeasurements(usage,result);
     delete usage.lastGenerationProgress;
     return result;
    }catch(error){
     if(recordFailedGenerationMeasurements(usage,error))delete usage.lastGenerationProgress;
     else recordInterruptedGenerationMeasurements(usage);
     throw error;
    }finally{usage.generationWallMs=addMeasurement(usage.generationWallMs,performance.now()-started);notify();}
   };
  }
  return Reflect.get(target,property,target);
 }});
}
