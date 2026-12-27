// @ts-expect-error Shared worker adapter policy.
import {preferHighPerformanceAdapterRequests,requestAdapterWithFallback} from '../../../dist/webgpu-preference.js';
export {preferHighPerformanceAdapterRequests,requestAdapterWithFallback};

export type GpuPort={requestAdapter:(options?:{powerPreference?:'low-power'|'high-performance'})=>Promise<unknown>};
type AdapterStatus='available'|'unavailable'|'timed-out'|'failed';

/** A browser adapter is a hint, not evidence of a GPU inference session.
 * The browser request cannot be revoked. Close its fallback window on exit. */
export async function probeWebGPU(gpu:GpuPort|null|undefined,timeoutMs=8000,signal?:AbortSignal):Promise<AdapterStatus>{
 if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)throw Error('Invalid WebGPU check timeout');
 if(signal?.aborted)throw Error('Stopped');
 if(!gpu)return 'unavailable';
 const controller=new AbortController();
 let timer:ReturnType<typeof setTimeout>|undefined;
 const stop=()=>controller.abort();
 signal?.addEventListener('abort',stop,{once:true});
 try{
  const deadline=new Promise<AdapterStatus>(resolve=>{
   timer=setTimeout(()=>controller.abort(),timeoutMs);
   controller.signal.addEventListener('abort',()=>resolve('timed-out'),{once:true});
  });
  const request=Promise.resolve().then(()=>requestAdapterWithFallback(gpu,undefined,controller.signal))
   .then<AdapterStatus,AdapterStatus>(adapter=>adapter?'available':'unavailable',()=>'failed');
  const result=await Promise.race([request,deadline]);
  if(signal?.aborted)throw Error('Stopped');
  return result;
 }finally{
  clearTimeout(timer);
  signal?.removeEventListener('abort',stop);
  controller.abort();
 }
}
