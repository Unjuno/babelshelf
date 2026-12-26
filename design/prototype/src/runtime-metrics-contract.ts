export type RuntimeExecutionBackend='webgpu'|'cpu-wasm';
export type RuntimeGpuFallbackReason='webgpu-unavailable'|'webgpu-model-load-failed'|'webgpu-no-layers-offloaded';
export function isRuntimeExecutionBackend(value:unknown):value is RuntimeExecutionBackend{return value==='webgpu'||value==='cpu-wasm';}
export function isRuntimeGpuFallbackReason(value:unknown):value is RuntimeGpuFallbackReason{return value==='webgpu-unavailable'||value==='webgpu-model-load-failed'||value==='webgpu-no-layers-offloaded';}
export type RuntimeLoadMetrics={verificationMs?:number;importMs?:number;runtimeLoadMs?:number;totalLoadMs?:number;runtimeModuleReused?:boolean;executionBackend?:RuntimeExecutionBackend;runtimeVariant?:'standard'|'compatibility';gpuFallbackReason?:RuntimeGpuFallbackReason};
/** Optional worker-reported load phases only; never adapter identity or raw output. */
export function safeRuntimeLoadMetrics(value:unknown):RuntimeLoadMetrics|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const source=value as Record<string,unknown>,result:RuntimeLoadMetrics={};
 for(const key of ['verificationMs','importMs','runtimeLoadMs','totalLoadMs'] as const){const n=source[key];if(typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER)result[key]=n;}
 if(typeof source.runtimeModuleReused==='boolean')result.runtimeModuleReused=source.runtimeModuleReused;
 if(isRuntimeExecutionBackend(source.executionBackend))result.executionBackend=source.executionBackend;
 if(source.runtimeVariant==='standard'||source.runtimeVariant==='compatibility')result.runtimeVariant=source.runtimeVariant;
 if(isRuntimeGpuFallbackReason(source.gpuFallbackReason))result.gpuFallbackReason=source.gpuFallbackReason;
 return Object.keys(result).length?result:undefined;
}

export type RuntimeGenerationMetrics={countMs?:number;visibleTextTtftMs?:number;generationMs?:number;outputTokens?:number;generationTokensPerSecond?:number;runtimeTtftMs?:number;runtimePrefillMs?:number;runtimeDecodeMs?:number;runtimeDecodeTokensPerSecond?:number;runtimePromptTokens?:number;runtimeCachedTokens?:number;requestedThreads?:number;runtimeThreads?:number;runtimeObservedGpuLayers?:number;runtimeObservedGpuTotalLayers?:number;executionBackend?:RuntimeExecutionBackend;gpuFallbackReason?:RuntimeGpuFallbackReason;decodePipelineDepth?:number;memoryBefore?:Record<string,number>;memoryAfter?:Record<string,number>};
/** Validated prompt-processing counters emitted while a supported runtime is streaming. */
export type RuntimeGenerationProgress={promptProcessedTokens?:number;promptTotalTokens?:number;runtimeMetrics?:Pick<RuntimeGenerationMetrics,'runtimePrefillMs'|'runtimeDecodeMs'|'runtimeDecodeTokensPerSecond'|'runtimePromptTokens'|'runtimeCachedTokens'|'outputTokens'>};
export function safeRuntimeGenerationProgress(value:unknown):RuntimeGenerationProgress|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const source=value as Record<string,unknown>,processed=source.promptProcessedTokens,total=source.promptTotalTokens,result:RuntimeGenerationProgress={};
 if(Number.isSafeInteger(processed)&&Number(processed)>=0&&Number.isSafeInteger(total)&&Number(total)>=1&&Number(processed)<=Number(total)){result.promptProcessedTokens=Number(processed);result.promptTotalTokens=Number(total);}
 const candidate=safeRuntimeMetrics(source.runtimeMetrics);
 if(candidate){const runtimeMetrics:NonNullable<RuntimeGenerationProgress['runtimeMetrics']>={};for(const key of ['runtimePrefillMs','runtimeDecodeMs','runtimeDecodeTokensPerSecond','runtimePromptTokens','runtimeCachedTokens','outputTokens'] as const){const metric=candidate[key];if(metric!==undefined)runtimeMetrics[key]=metric;}if(Object.keys(runtimeMetrics).length)result.runtimeMetrics=runtimeMetrics;}
 return result.promptProcessedTokens!==undefined||result.runtimeMetrics?result:undefined;
}
/** Merge validated cumulative snapshots for one generation. A progress
 * update can carry either the prefill counters or just a timing delta. */
export function mergeGenerationProgress(previous:RuntimeGenerationProgress|undefined,next:RuntimeGenerationProgress):RuntimeGenerationProgress{
 const merged={...previous,...next};
 if(next.runtimeMetrics)merged.runtimeMetrics={...previous?.runtimeMetrics,...next.runtimeMetrics};
 return merged;
}
const metricNames=['countMs','visibleTextTtftMs','generationMs','generationTokensPerSecond','runtimeTtftMs','runtimePrefillMs','runtimeDecodeMs','runtimeDecodeTokensPerSecond','decodePipelineDepth'] as const;
function safeMetricMap(value:unknown):Record<string,number>|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const result:Record<string,number>={};
 for(const [key,number] of Object.entries(value).slice(0,16))if(/^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(key)&&typeof number==='number'&&Number.isFinite(number)&&number>=0&&number<=Number.MAX_SAFE_INTEGER)result[key]=number;
 return Object.keys(result).length?result:undefined;
}
export function safeRuntimeMetrics(value:unknown):RuntimeGenerationMetrics|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const source=value as Record<string,unknown>,result:RuntimeGenerationMetrics={};
 for(const key of metricNames){const number=source[key];if(typeof number==='number'&&Number.isFinite(number)&&number>=0&&number<=Number.MAX_SAFE_INTEGER)(result as Record<string,unknown>)[key]=number;}
 for(const key of ['runtimePromptTokens','runtimeCachedTokens','outputTokens','requestedThreads','runtimeThreads','runtimeObservedGpuLayers','runtimeObservedGpuTotalLayers'] as const){const number=source[key],thread=key==='requestedThreads'||key==='runtimeThreads',gpu=key==='runtimeObservedGpuLayers'||key==='runtimeObservedGpuTotalLayers';if(typeof number==='number'&&Number.isSafeInteger(number)&&number>=(thread?1:0)&&number<=(thread?64:gpu?1024:Number.MAX_SAFE_INTEGER))result[key]=number;}
 if(isRuntimeExecutionBackend(source.executionBackend))result.executionBackend=source.executionBackend;
 if(isRuntimeGpuFallbackReason(source.gpuFallbackReason))result.gpuFallbackReason=source.gpuFallbackReason;
 const memoryBefore=safeMetricMap(source.memoryBefore),memoryAfter=safeMetricMap(source.memoryAfter);
 if(memoryBefore)result.memoryBefore=memoryBefore;if(memoryAfter)result.memoryAfter=memoryAfter;
 return Object.keys(result).length?result:undefined;
}
