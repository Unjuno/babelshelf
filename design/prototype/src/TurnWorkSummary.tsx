import type {ActivityRecord} from './activity-contract.ts';
import {summarizeTurnWork} from './turn-work-summary.ts';

function duration(value:number){return value<1000?`${Math.round(value)} ms`:`${(value/1000).toFixed(1)} s`;}

export default function TurnWorkSummary({activities}:{activities:readonly ActivityRecord[]}){
 const summary=summarizeTurnWork(activities);
 if(!summary)return null;
 return <section aria-label="Turn work summary" className="turn-work-summary">
  <p className="source-revision">Recorded phases only · not total turn time</p>
  <div className="capability-row"><span>Text model attempts</span><span>{summary.measuredModelCalls}</span></div>
  <p className="source-revision">Includes failed and stopped attempts. A count does not mean an answer completed.</p>
  {summary.decisionChecks>0&&<div className="capability-row"><span>Decision checks · receipt time</span><span>{summary.decisionChecks}{summary.decisionElapsedMs!==undefined?` · ${duration(summary.decisionElapsedMs)}`:''}</span></div>}
  {summary.promptTokens!==undefined&&<div className="capability-row"><span>Prompt tokens · observed</span><span>{summary.promptTokens.toLocaleString()}</span></div>}
  {summary.lastCountedPromptTokens!==undefined&&<div className="capability-row"><span>Last input count · exact</span><span>{summary.lastCountedPromptTokens.toLocaleString()}</span></div>}
  {summary.outputTokens!==undefined&&<div className="capability-row"><span>Generated tokens · observed</span><span>{summary.outputTokens.toLocaleString()}</span></div>}
  {summary.executionBackend&&<div className="capability-row"><span>Text route · observed</span><span>{summary.executionBackend==='webgpu'?`WebGPU${summary.runtimeObservedGpuLayers!==undefined&&summary.runtimeObservedGpuTotalLayers!==undefined?` · ${summary.runtimeObservedGpuLayers}/${summary.runtimeObservedGpuTotalLayers} GPU layers`:''}`:summary.executionBackend==='cpu-wasm'?'CPU · WASM':'Mixed · multiple routes'}</span></div>}
  {summary.gpuFallbackReason&&summary.executionBackend==='cpu-wasm'&&<div className="capability-row"><span>GPU fallback</span><span>{summary.gpuFallbackReason==='mixed'?'Multiple fallback causes':summary.gpuFallbackReason==='webgpu-unavailable'?'WebGPU unavailable':summary.gpuFallbackReason==='webgpu-no-layers-offloaded'?'GPU ran no model layers':'WebGPU model load failed'} · CPU/WASM used</span></div>}
  {summary.tokenCountMs!==undefined&&<div className="capability-row"><span>Token counting</span><span>{duration(summary.tokenCountMs)}</span></div>}
  {summary.generationMs!==undefined&&<div className="capability-row"><span>Text generation</span><span>{duration(summary.generationMs)}</span></div>}
  {summary.measuredToolCalls>0&&<div className="capability-row"><span>Tool calls · receipt time</span><span>{summary.measuredToolCalls}{summary.toolElapsedMs!==undefined?` · ${duration(summary.toolElapsedMs)}`:''}</span></div>}
 </section>;
}
