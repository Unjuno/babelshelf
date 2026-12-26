import type {RuntimeExecutionBackend,RuntimeGenerationProgress,RuntimeGpuFallbackReason,RuntimePromptCacheMode} from './runtime-metrics-contract.ts';

/** Only values actually reported by contributing generations or activities. */
export type RuntimeWorkTotals={
 runtimePrefillMs?:number;
 runtimeDecodeMs?:number;
 runtimeCachedTokens?:number;
 runtimeEvaluatedTokens?:number;
 runtimePromptCacheMode?:RuntimePromptCacheMode|'mixed';
};

/** Keep layer evidence as one observation. Null marks a conflict that later calls cannot resolve. */
export type RuntimeExecutionTotals={
 executionBackend?:RuntimeExecutionBackend|'mixed';
 gpuFallbackReason?:RuntimeGpuFallbackReason|'mixed';
 runtimeObservedGpuLayers?:number|null;
 runtimeObservedGpuTotalLayers?:number|null;
};

/** Bounded local text inference totals and the verified execution route. */
export type InferenceMeasurements=RuntimeWorkTotals&RuntimeExecutionTotals&{measuredModelCalls:number;promptTokens?:number;outputTokens?:number;lastCountedPromptTokens?:number|null;lastGenerationProgress?:RuntimeGenerationProgress;countMs?:number;generationWallMs?:number;runtimeTtftMs?:number};
