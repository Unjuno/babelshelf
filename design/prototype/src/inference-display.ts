import {LFM3_REUSE_LIMIT} from '../../../dist/local-engines.js';
import type {RuntimePromptCacheMode,RuntimeGpuFallbackReason} from './runtime-metrics-contract.ts';
import type {RuntimeExecutionTotals,RuntimeWorkTotals} from './inference-measurements-contract.ts';

const cacheLabels:Record<RuntimePromptCacheMode|'mixed',string>={
 disabled:'Off for this runtime',
 'context-window':'Off for LFM3 above '+LFM3_REUSE_LIMIT/1024+'K',
 cold:'No previous generation',
 invalidated:'Checkpoint cleared',
 requested:'Reuse requested',
 mixed:'Varied across calls'
};

const fallbackLabels:Record<RuntimeGpuFallbackReason|'mixed',string>={
 mixed:'Multiple fallback causes',
 'webgpu-unavailable':'WebGPU unavailable',
 'webgpu-no-layers-offloaded':'GPU ran no model layers',
 'webgpu-model-load-failed':'WebGPU model load failed'
};

/** Only observed measurements, never inferred from model names or preferences. */
export function inferenceLabels(metrics:RuntimeExecutionTotals&RuntimeWorkTotals){
 const {executionBackend:backend,gpuFallbackReason:reason,runtimePromptCacheMode:mode,runtimeObservedGpuLayers:layers,runtimeObservedGpuTotalLayers:total}=metrics;
 const route=backend==='webgpu'?'WebGPU'+(layers!=null&&total!=null?' · '+layers+'/'+total+' GPU layers':'')
  :backend==='cpu-wasm'?'CPU · WASM':backend==='mixed'?'Mixed · multiple routes':undefined;
 const cpuUse=backend==='mixed'?'CPU/WASM used for part of this run':backend==='cpu-wasm'?'CPU/WASM used':undefined;
 const fallback=cpuUse&&typeof reason==='string'&&Object.hasOwn(fallbackLabels,reason)?fallbackLabels[reason]+' · '+cpuUse:undefined;
 const reuse=mode&&Object.hasOwn(cacheLabels,mode)?cacheLabels[mode]:undefined;
 return {route,fallback,reuse};
}
