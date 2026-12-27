import {probeWebGPU,type GpuPort} from './webgpu-preference.ts';

/** This model requires WebGPU before acquisition and again at execution. */
export async function requireVisionWebGPU(gpu:GpuPort|null|undefined,timeoutMs?:number,signal?:AbortSignal):Promise<void>{
 if(!gpu)throw Error('WebGPU is not available in this browser · this image model needs WebGPU');
 const status=await probeWebGPU(gpu,timeoutMs,signal);
 if(status==='timed-out')throw Error('WebGPU check timed out · retry');
 if(status==='failed')throw Error('WebGPU check failed · retry');
 if(status==='unavailable')throw Error('No compatible WebGPU adapter is available · this image model needs WebGPU');
}
