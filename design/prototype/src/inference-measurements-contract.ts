import type {RuntimeExecutionBackend,RuntimeGenerationProgress,RuntimeGpuFallbackReason} from './runtime-metrics-contract.ts';

/** Bounded local text inference totals and the verified execution route. */
export type InferenceMeasurements={measuredModelCalls:number;promptTokens?:number;outputTokens?:number;lastCountedPromptTokens?:number|null;lastGenerationProgress?:RuntimeGenerationProgress;countMs?:number;generationWallMs?:number;runtimeTtftMs?:number;runtimePrefillMs?:number;runtimeDecodeMs?:number;runtimeCachedTokens?:number;executionBackend?:RuntimeExecutionBackend|'mixed';gpuFallbackReason?:RuntimeGpuFallbackReason|'mixed';runtimeObservedGpuLayers?:number|null;runtimeObservedGpuTotalLayers?:number|null};
