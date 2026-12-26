import type {ActivityRecord} from './activity-contract.ts';
import type {RuntimePromptCacheMode} from './runtime-metrics-contract.ts';
import {summarizeTurnWork} from './turn-work-summary.ts';

const cacheLabels:Record<RuntimePromptCacheMode|'mixed',string>={
 disabled:'Off for this runtime',
 'context-window':'Off for LFM3 above 8K',
 cold:'No previous generation',
 invalidated:'Checkpoint cleared',
 requested:'Reuse requested',
 mixed:'Varied across calls'
};

function duration(value:number){return value<1000?`${Math.round(value)} ms`:`${(value/1000).toFixed(1)} s`;}

export default function TurnWorkSummary({activities}:{activities:readonly ActivityRecord[]}){
 const summary=summarizeTurnWork(activities);
 if(!summary)return null;
 return <section aria-label="Turn work summary" className="turn-work-summary">
  <p className="source-revision">Recorded phases only · not total turn time</p>
  <div className="capability-row"><span>Text model attempts</span><span>{summary.measuredModelCalls}</span></div>
  <p className="source-revision">Includes failed and stopped attempts. A count does not mean an answer completed.</p>
  {(['textLoads','decisionLoads'] as const).map(key=>{
   const loads=summary[key];
   return loads&&<div key={key} className="capability-row"><span>{key==='textLoads'?'Text':'Decision'} model loads</span><span>{loads.succeeded}/{loads.attempts} succeeded · {duration(loads.elapsedMs)}</span></div>;
  })}
  {summary.priorUnloads&&<div className="capability-row"><span>Prior model unloads</span><span>{summary.priorUnloads.count} · {duration(summary.priorUnloads.elapsedMs)}</span></div>}
  {summary.decisionChecks>0&&<div className="capability-row"><span>Decision checks · receipt time</span><span>{summary.decisionChecks}{summary.decisionElapsedMs!==undefined?` · ${duration(summary.decisionElapsedMs)}`:''}</span></div>}
  {summary.promptTokens!==undefined&&<div className="capability-row"><span>Prompt tokens · observed</span><span>{summary.promptTokens.toLocaleString()}</span></div>}
  {summary.lastCountedPromptTokens!==undefined&&<div className="capability-row"><span>Last input count · exact</span><span>{summary.lastCountedPromptTokens.toLocaleString()}</span></div>}
  {summary.lastGenerationProgress?.promptProcessedTokens!==undefined&&summary.lastGenerationProgress.promptTotalTokens!==undefined&&<div className="capability-row"><span>Input processing · runtime reported</span><span>{summary.lastGenerationProgress.promptProcessedTokens.toLocaleString()} / {summary.lastGenerationProgress.promptTotalTokens.toLocaleString()} tokens</span></div>}
  {summary.lastGenerationProgress?.runtimeMetrics&&<>
   {summary.lastGenerationProgress.runtimeMetrics.outputTokens!==undefined&&<div className="capability-row"><span>Generated tokens · current attempt</span><span>{summary.lastGenerationProgress.runtimeMetrics.outputTokens.toLocaleString()} · runtime reported</span></div>}
   {summary.lastGenerationProgress.runtimeMetrics.runtimePrefillMs!==undefined&&<div className="capability-row"><span>Runtime prefill · current attempt</span><span>{duration(summary.lastGenerationProgress.runtimeMetrics.runtimePrefillMs)}</span></div>}
   {summary.lastGenerationProgress.runtimeMetrics.runtimeDecodeMs!==undefined&&<div className="capability-row"><span>Runtime decode · current attempt</span><span>{duration(summary.lastGenerationProgress.runtimeMetrics.runtimeDecodeMs)}</span></div>}
   {summary.lastGenerationProgress.runtimeMetrics.runtimeEvaluatedTokens!==undefined&&<div className="capability-row"><span>New input tokens · current attempt</span><span>{summary.lastGenerationProgress.runtimeMetrics.runtimeEvaluatedTokens.toLocaleString()}</span></div>}
  {summary.lastGenerationProgress.runtimeMetrics.runtimeCachedTokens!==undefined&&<div className="capability-row"><span>Prompt cache · current attempt</span><span>{summary.lastGenerationProgress.runtimeMetrics.runtimeCachedTokens.toLocaleString()} · runtime reported</span></div>}
  </>}
  {summary.outputTokens!==undefined&&<div className="capability-row"><span>Generated tokens · observed</span><span>{summary.outputTokens.toLocaleString()}</span></div>}
  {summary.runtimePrefillMs!==undefined&&<div className="capability-row"><span>Runtime prefill · reported</span><span>{duration(summary.runtimePrefillMs)}</span></div>}
  {summary.runtimeDecodeMs!==undefined&&<div className="capability-row"><span>Runtime decode · reported</span><span>{duration(summary.runtimeDecodeMs)}</span></div>}
  {summary.runtimePromptCacheMode&&<div className="capability-row"><span>Prompt reuse</span><span>{cacheLabels[summary.runtimePromptCacheMode]}</span></div>}
  {summary.runtimeEvaluatedTokens!==undefined&&<div className="capability-row"><span>New input tokens · reported</span><span>{summary.runtimeEvaluatedTokens.toLocaleString()}</span></div>}
  {summary.runtimeCachedTokens!==undefined&&<div className="capability-row"><span>Prompt cache tokens · reported</span><span>{summary.runtimeCachedTokens.toLocaleString()}</span></div>}
  {(summary.runtimePrefillMs!==undefined||summary.runtimeDecodeMs!==undefined||summary.runtimeEvaluatedTokens!==undefined||summary.runtimeCachedTokens!==undefined)&&<p className="source-revision">Runtime totals include only measurements the model returned. Missing phases are not counted as zero.</p>}
  {summary.executionBackend&&<div className="capability-row"><span>Text route · observed</span><span>{summary.executionBackend==='webgpu'?`WebGPU${summary.runtimeObservedGpuLayers!==undefined&&summary.runtimeObservedGpuTotalLayers!==undefined?` · ${summary.runtimeObservedGpuLayers}/${summary.runtimeObservedGpuTotalLayers} GPU layers`:''}`:summary.executionBackend==='cpu-wasm'?'CPU · WASM':'Mixed · multiple routes'}</span></div>}
  {summary.gpuFallbackReason&&summary.executionBackend==='cpu-wasm'&&<div className="capability-row"><span>GPU fallback</span><span>{summary.gpuFallbackReason==='mixed'?'Multiple fallback causes':summary.gpuFallbackReason==='webgpu-unavailable'?'WebGPU unavailable':summary.gpuFallbackReason==='webgpu-no-layers-offloaded'?'GPU ran no model layers':'WebGPU model load failed'} · CPU/WASM used</span></div>}
  {summary.tokenCountMs!==undefined&&<div className="capability-row"><span>Token counting</span><span>{duration(summary.tokenCountMs)}</span></div>}
  {summary.generationMs!==undefined&&<div className="capability-row"><span>Text generation</span><span>{duration(summary.generationMs)}</span></div>}
  {summary.measuredToolCalls>0&&<div className="capability-row"><span>Tool calls · receipt time</span><span>{summary.measuredToolCalls}{summary.toolElapsedMs!==undefined?` · ${duration(summary.toolElapsedMs)}`:''}</span></div>}
 </section>;
}
