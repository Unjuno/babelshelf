import {probeWebGPU,type GpuPort} from './webgpu-preference.ts';

export type DecisionGpuProbe='available'|'unavailable'|'timed-out';

/** A failed probe leaves the local WASM path available. */
export async function probeDecisionWebGPU(gpu:GpuPort|null|undefined,timeoutMs?:number,signal?:AbortSignal):Promise<DecisionGpuProbe>{
 const status=await probeWebGPU(gpu,timeoutMs,signal);
 return status==='failed'?'unavailable':status;
}
