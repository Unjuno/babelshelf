export type RuntimeExecutionBackend='webgpu'|'cpu-wasm';
export type RuntimeGpuFallbackReason='webgpu-unavailable'|'webgpu-model-load-failed'|'webgpu-no-layers-offloaded';
const promptCacheModes=['disabled','context-window','cold','invalidated','requested'] as const;
export type RuntimePromptCacheMode=typeof promptCacheModes[number];
export function isRuntimePromptCacheMode(value:unknown):value is RuntimePromptCacheMode{
 return promptCacheModes.some(mode=>mode===value);
}
export function isRuntimeExecutionBackend(value:unknown):value is RuntimeExecutionBackend{return value==='webgpu'||value==='cpu-wasm';}
export function isRuntimeGpuFallbackReason(value:unknown):value is RuntimeGpuFallbackReason{return value==='webgpu-unavailable'||value==='webgpu-model-load-failed'||value==='webgpu-no-layers-offloaded';}
export type RuntimeLoadMetrics={verificationSource?:'digest'|'snapshot'|'reader';fileOpenMs?:number;backendPreflightMs?:number;fileHashMs?:number;verificationMs?:number;importMs?:number;runtimeLoadMs?:number;totalLoadMs?:number;runtimeModuleReused?:boolean;executionBackend?:RuntimeExecutionBackend;runtimeVariant?:'standard'|'compatibility';gpuFallbackReason?:RuntimeGpuFallbackReason};
/** Optional worker-reported load phases only; never adapter identity or raw output. */
export function safeRuntimeLoadMetrics(value:unknown):RuntimeLoadMetrics|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const source=value as Record<string,unknown>,result:RuntimeLoadMetrics={};
 for(const key of ['fileOpenMs','backendPreflightMs','verificationMs','importMs','runtimeLoadMs','totalLoadMs'] as const){const n=source[key];if(typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER)result[key]=n;}
 if(source.verificationSource==='digest'||source.verificationSource==='snapshot'||source.verificationSource==='reader')result.verificationSource=source.verificationSource;
 const hash=source.fileHashMs;
 if(result.verificationSource==='digest'&&typeof hash==='number'&&Number.isFinite(hash)&&hash>=0&&hash<=(result.verificationMs??Number.MAX_SAFE_INTEGER))result.fileHashMs=hash;
 if(typeof source.runtimeModuleReused==='boolean')result.runtimeModuleReused=source.runtimeModuleReused;
 if(isRuntimeExecutionBackend(source.executionBackend))result.executionBackend=source.executionBackend;
 if(source.runtimeVariant==='standard'||source.runtimeVariant==='compatibility')result.runtimeVariant=source.runtimeVariant;
 if(isRuntimeGpuFallbackReason(source.gpuFallbackReason))result.gpuFallbackReason=source.gpuFallbackReason;
 return Object.keys(result).length?result:undefined;
}

const metricNames=['countMs','visibleTextTtftMs','generationMs','generationTokensPerSecond','runtimeTtftMs','runtimePrefillMs','runtimeDecodeMs','runtimeDecodeTokensPerSecond','decodePipelineDepth'] as const;
const integerMetricNames=['runtimePromptTokens','runtimeCachedTokens','runtimeEvaluatedTokens','outputTokens','requestedThreads','runtimeThreads','requestedBatchTokens','requestedMicroBatchTokens','requestedCheckpointLimit','requestedCheckpointMinTokens','runtimeObservedGpuLayers','runtimeObservedGpuTotalLayers'] as const;
const progressMetricNames=['runtimePrefillMs','runtimeDecodeMs','runtimeDecodeTokensPerSecond','runtimePromptTokens','runtimeCachedTokens','runtimeEvaluatedTokens','outputTokens'] as const;
const runtimeKeys=new Set<string>([...metricNames,...integerMetricNames,'runtimePromptCacheMode','executionBackend','gpuFallbackReason','memoryBefore','memoryAfter']);
export type RuntimeGenerationMetrics=Partial<Record<typeof metricNames[number]|typeof integerMetricNames[number],number>>&{
 runtimePromptCacheMode?:RuntimePromptCacheMode;
 executionBackend?:RuntimeExecutionBackend;
 gpuFallbackReason?:RuntimeGpuFallbackReason;
 memoryBefore?:Record<string,number>;
 memoryAfter?:Record<string,number>;
};
/** Validated prompt-processing counters emitted while a supported runtime is streaming. */
export type RuntimeGenerationProgress={promptProcessedTokens?:number;promptTotalTokens?:number;runtimeMetrics?:Pick<RuntimeGenerationMetrics,typeof progressMetricNames[number]|'runtimePromptCacheMode'|'executionBackend'|'gpuFallbackReason'|'runtimeObservedGpuLayers'|'runtimeObservedGpuTotalLayers'>};
export function safeRuntimeGenerationProgress(value:unknown):RuntimeGenerationProgress|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const source=value as Record<string,unknown>,processed=source.promptProcessedTokens,total=source.promptTotalTokens,result:RuntimeGenerationProgress={};
 if(Number.isSafeInteger(processed)&&Number(processed)>=0&&Number.isSafeInteger(total)&&Number(total)>=1&&Number(processed)<=Number(total)){result.promptProcessedTokens=Number(processed);result.promptTotalTokens=Number(total);}
 const candidate=safeRuntimeMetrics(source.runtimeMetrics);
 if(candidate){
  const runtimeMetrics:NonNullable<RuntimeGenerationProgress['runtimeMetrics']>={};
  for(const key of progressMetricNames){
   if(candidate[key]!==undefined)runtimeMetrics[key]=candidate[key];
  }
  // Metadata by itself cannot extend the inactivity timer.
  if(Object.keys(runtimeMetrics).length){
   for(const key of ['runtimePromptCacheMode','executionBackend','gpuFallbackReason','runtimeObservedGpuLayers','runtimeObservedGpuTotalLayers'] as const){
    if(candidate[key]!==undefined)Object.assign(runtimeMetrics,{[key]:candidate[key]});
   }
   result.runtimeMetrics=runtimeMetrics;
  }
 }
 return result.promptProcessedTokens!==undefined||result.runtimeMetrics?result:undefined;
}
/** Merge validated cumulative snapshots for one generation. A progress
 * update can carry either the prefill counters or just a timing delta. */
export function mergeGenerationProgress(previous:RuntimeGenerationProgress|undefined,next:RuntimeGenerationProgress):RuntimeGenerationProgress{
 const merged={...previous,...next};
 if(next.runtimeMetrics)merged.runtimeMetrics={...previous?.runtimeMetrics,...next.runtimeMetrics};
 return merged;
}
function safeMetricMap(value:unknown):Record<string,number>|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const result:Record<string,number>={};
 for(const [key,number] of Object.entries(value).slice(0,16))if(/^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(key)&&typeof number==='number'&&Number.isFinite(number)&&number>=0&&number<=Number.MAX_SAFE_INTEGER)result[key]=number;
 return Object.keys(result).length?result:undefined;
}
export function safeRuntimeMetrics(value:unknown):RuntimeGenerationMetrics|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const source=value as Record<string,unknown>,result:RuntimeGenerationMetrics={};
 for(const key of metricNames){const number=source[key];if(typeof number==='number'&&Number.isFinite(number)&&number>=0&&number<=Number.MAX_SAFE_INTEGER)result[key]=number;}
 for(const key of integerMetricNames){
  const number=source[key];
  if(typeof number!=='number'||!Number.isSafeInteger(number))continue;
  const thread=key==='requestedThreads'||key==='runtimeThreads';
  const batch=key==='requestedBatchTokens'||key==='requestedMicroBatchTokens';
  const gpu=key==='runtimeObservedGpuLayers'||key==='runtimeObservedGpuTotalLayers';
  const max=thread?64:batch?262144:gpu?1024:Number.MAX_SAFE_INTEGER;
  if(number>=(thread||batch?1:0)&&number<=max)result[key]=number;
 }
 if(isRuntimeExecutionBackend(source.executionBackend))result.executionBackend=source.executionBackend;
 if(isRuntimeGpuFallbackReason(source.gpuFallbackReason))result.gpuFallbackReason=source.gpuFallbackReason;
 if(isRuntimePromptCacheMode(source.runtimePromptCacheMode))result.runtimePromptCacheMode=source.runtimePromptCacheMode;
 const memoryBefore=safeMetricMap(source.memoryBefore),memoryAfter=safeMetricMap(source.memoryAfter);
 if(memoryBefore)result.memoryBefore=memoryBefore;if(memoryAfter)result.memoryAfter=memoryAfter;
 return Object.keys(result).length?result:undefined;
}

/** Stored device results must reject an unrecognized key or a dropped value.
 * Empty legacy measurement maps remain valid, unlike a malformed map. */
export function isRuntimeGenerationMetrics(value:unknown):value is RuntimeGenerationMetrics{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const safe=safeRuntimeMetrics(value);
 for(const [key,entry] of Object.entries(value)){
  if(!runtimeKeys.has(key))return false;
  if(key==='memoryBefore'||key==='memoryAfter'){
   if(!entry||typeof entry!=='object'||Array.isArray(entry))return false;
   if(Object.keys(entry).length!==Object.keys(safe?.[key]??{}).length)return false;
  }else if(safe?.[key as keyof RuntimeGenerationMetrics]!==entry)return false;
 }
 return true;
}
