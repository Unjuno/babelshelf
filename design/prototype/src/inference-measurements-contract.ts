/** Numeric-only totals reported by a local text inference workflow. */
export type InferenceMeasurements={measuredModelCalls:number;promptTokens?:number;outputTokens?:number;countMs?:number;generationWallMs?:number;runtimeTtftMs?:number;runtimePrefillMs?:number;runtimeDecodeMs?:number;runtimeCachedTokens?:number};
