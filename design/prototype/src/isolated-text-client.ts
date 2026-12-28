import {PlannerOutputError} from './planner-error.ts';
import type {TextWorkerClient,TextWorkerCommand} from './text-worker-protocol.ts';
import {safeRuntimeGenerationProgress,type RuntimeGenerationProgress} from './runtime-metrics-contract.ts';
// Metrics are sparse cumulative snapshots. Only new work counts as activity.
// Timing and cache metadata still reach consumers even when the worker stalls.
function generationWatchdog(renew:()=>void){
 let processed=0,evaluated=0,generated=0;
 return (progress:RuntimeGenerationProgress)=>{
  const nextProcessed=progress.promptProcessedTokens??0;
  const nextEvaluated=progress.runtimeMetrics?.runtimeEvaluatedTokens??0;
  const nextGenerated=progress.runtimeMetrics?.outputTokens??0;
  if(nextProcessed<=processed&&nextEvaluated<=evaluated&&nextGenerated<=generated)return;
  processed=Math.max(processed,nextProcessed);
  evaluated=Math.max(evaluated,nextEvaluated);
  generated=Math.max(generated,nextGenerated);
  renew();
 };
}

// A dedicated client for hard-stoppable WASM inference. No automatic replay after Stop.
// A responsive load may legitimately take longer on a large local model, but
// a single foreground load should not leave users waiting for half an hour.
// The worker is retired on expiry; the separately stored model file is kept.
export const DEFAULT_TEXT_MODEL_LOAD_TIMEOUT_MS=10*60*1000;
// Import/compile has no progress event. Give slower phones room to initialize
// the bundled runtime while still retiring a silent worker within five minutes.
export const DEFAULT_TEXT_MODEL_INIT_TIMEOUT_MS=5*60*1000;
export const DEFAULT_TEXT_MODEL_COUNT_TIMEOUT_MS=60*1000;
export const DEFAULT_TEXT_MODEL_UNLOAD_TIMEOUT_MS=15*1000;
const DEFAULT_LOAD_IDLE_TIMEOUT_MS=5*60*1000;
export const DEFAULT_TEXT_GENERATION_IDLE_TIMEOUT_MS=5*60*1000;
export function createIsolatedTextClient(worker:Worker,{disposeHandshake=false,initArgs={},initTimeoutMs=DEFAULT_TEXT_MODEL_INIT_TIMEOUT_MS,loadTimeoutMs=DEFAULT_TEXT_MODEL_LOAD_TIMEOUT_MS,loadIdleTimeoutMs=DEFAULT_LOAD_IDLE_TIMEOUT_MS,countTimeoutMs=DEFAULT_TEXT_MODEL_COUNT_TIMEOUT_MS,unloadTimeoutMs=DEFAULT_TEXT_MODEL_UNLOAD_TIMEOUT_MS,generationIdleTimeoutMs=DEFAULT_TEXT_GENERATION_IDLE_TIMEOUT_MS}:{disposeHandshake?:boolean;initArgs?:any;initTimeoutMs?:number;loadTimeoutMs?:number;loadIdleTimeoutMs?:number;countTimeoutMs?:number;unloadTimeoutMs?:number;generationIdleTimeoutMs?:number}={}):TextWorkerClient{
 if(!Number.isSafeInteger(initTimeoutMs)||initTimeoutMs<1_000||initTimeoutMs>10*60*1000)throw Error('Invalid text model initialization timeout');
 if(!Number.isSafeInteger(loadTimeoutMs)||loadTimeoutMs<1000||loadTimeoutMs>60*60*1000||!Number.isSafeInteger(loadIdleTimeoutMs)||loadIdleTimeoutMs<1000||loadIdleTimeoutMs>loadTimeoutMs)throw Error('Invalid text model load timeout');
 if(!Number.isSafeInteger(countTimeoutMs)||countTimeoutMs<1_000||countTimeoutMs>10*60*1000)throw Error('Invalid text token-count timeout');
 if(!Number.isSafeInteger(unloadTimeoutMs)||unloadTimeoutMs<1_000||unloadTimeoutMs>5*60*1000)throw Error('Invalid text model unload timeout');
 if(!Number.isSafeInteger(generationIdleTimeoutMs)||generationIdleTimeoutMs<1000||generationIdleTimeoutMs>10*60*1000)throw Error('Invalid text generation inactivity timeout');
 let seq=0,loaded:string|null=null,fault:Error|null=null;
 let disposeTimer:ReturnType<typeof setTimeout>|undefined,disposing=false,terminated=false;
 let finishDisposal:(()=>void)|undefined,rejectDisposal:((error:Error)=>void)|undefined,disposal:Promise<void>|undefined,cleanupConfirmed=true;
 const terminate=(confirmed=true)=>{if(disposeTimer)clearTimeout(disposeTimer);cleanupConfirmed&&=confirmed;if(!terminated){terminated=true;try{worker.terminate();}catch{cleanupConfirmed=false;}}if(cleanupConfirmed)finishDisposal?.();else rejectDisposal?.(Error('Worker cleanup not confirmed'));};
 type Pending={resolve:(value:any)=>void;reject:(reason:Error)=>void;events?:any;timer?:ReturnType<typeof setTimeout>;renew?:()=>void;observe?:(progress:RuntimeGenerationProgress)=>void};
 const pending=new Map<number,Pending>();
 const clearPending=(item:{timer?:ReturnType<typeof setTimeout>})=>{if(item.timer!==undefined)clearTimeout(item.timer);};
 function fail(error:Error){fault=error;loaded=null;for(const item of pending.values()){clearPending(item);item.reject(error);}pending.clear();}
 worker.onmessage=({data})=>{if(!data||typeof data!=='object'){fail(Error('Text worker stopped'));terminate(!disposeHandshake);return;}if(disposing&&data.id===0&&data.type==='disposed'){terminate(data.cleanupFailed!==true);return;}const item=pending.get(data.id);if(!item)return;if(data.type==='done'||data.type==='error'){pending.delete(data.id);clearPending(item);if(data.type==='done')item.resolve(data.value);else{const d=data.diagnostic;let error:Error;if(d&&typeof d.raw==='string'&&d.raw.length<=8192&&typeof d.reason==='string'&&d.reason.length<=100&&typeof d.truncated==='boolean'){const planned=new PlannerOutputError(String(data.value),d.raw,d.reason);planned.diagnostic.truncated=d.truncated;error=planned;}else error=Error(data.value);if(Number.isSafeInteger(data.downloadedBytes)&&data.downloadedBytes>=0)Object.assign(error,{downloadedBytes:data.downloadedBytes});item.reject(error);}}else{if(data.type==='generation-progress'){const progress=safeRuntimeGenerationProgress(data.value);if(!progress)return;item.observe?.(progress);item.events?.(data.type,progress);return;}if(['progress','answer-preview'].includes(data.type)&&typeof data.value==='string'&&data.value.length>0&&data.value.length<=32768)item.renew?.();item.events?.(data.type,data.value);}};
 worker.onerror=worker.onmessageerror=()=>{fail(Error('Text worker stopped'));terminate(!disposeHandshake);};
 const call=(cmd:TextWorkerCommand,args:any={},events?:any):Promise<any>=>{
  if(fault)return Promise.reject(fault);
  return new Promise((resolve,reject)=>{const id=++seq,item:Pending={resolve,reject,events};pending.set(id,item);
   const expire=(message:string,code:string)=>{if(pending.get(id)!==item)return;const error=Object.assign(Error(message),{code});fail(error);void abort().catch(()=>{});};
   if(cmd==='init')item.timer=setTimeout(()=>expire(`Text runtime initialization timed out after ${Math.ceil(initTimeoutMs/1000)} seconds · reload the app to retry`,'text_runtime_init_timeout'),initTimeoutMs);
   if(cmd==='count')item.timer=setTimeout(()=>{const seconds=Math.ceil(countTimeoutMs/1000);expire(`Text token count timed out after ${seconds} second${seconds===1?'':'s'} · reload the model to retry`,'text_model_count_timeout');},countTimeoutMs);
   if(cmd==='unload')item.timer=setTimeout(()=>{const seconds=Math.ceil(unloadTimeoutMs/1000);expire(`Text model unload timed out after ${seconds} second${seconds===1?'':'s'} · worker stopped`,'text_model_unload_timeout');},unloadTimeoutMs);
   if(cmd==='generate'){item.renew=()=>{clearPending(item);item.timer=setTimeout(()=>expire(`No text-generation progress for ${Math.ceil(generationIdleTimeoutMs/1000)} seconds · model stopped; load it to retry`,'text_model_generation_stalled'),generationIdleTimeoutMs);};item.observe=generationWatchdog(item.renew);item.renew();}
   try{worker.postMessage({id,cmd,args});}catch(error){pending.delete(id);clearPending(item);reject(error);}});
 };
 function abort(){if(disposal)return disposal;disposal=new Promise<void>((resolve,reject)=>{finishDisposal=resolve;rejectDisposal=reject;});void disposal.catch(()=>{});if(terminated){terminate(cleanupConfirmed);return disposal;}if(!fault)fail(Error('Stopped'));if(disposeHandshake){disposing=true;disposeTimer=setTimeout(()=>terminate(false),1000);try{worker.postMessage({id:0,cmd:'dispose'});}catch{terminate(false);}}else terminate();return disposal;}
 return {worker:{terminate:abort},get failed(){return !!fault;},get loaded(){return loaded;},init:()=>call('init',initArgs),call,
 async load(id:string,events?:any){
  loaded=null;let hardTimer:ReturnType<typeof setTimeout>|undefined,idleTimer:ReturnType<typeof setTimeout>|undefined,rejectTimeout:(error:Error)=>void=()=>{};
  const timeout=new Promise<never>((_resolve,reject)=>{rejectTimeout=reject;});
  const failLoad=(message:string,code:'text_model_load_timeout'|'text_model_load_stalled')=>{const error=Object.assign(Error(message),{code});rejectTimeout(error);};
  const minutes=(value:number)=>Math.max(1,Math.ceil(value/60000));
  const resetIdle=()=>{if(idleTimer)clearTimeout(idleTimer);const limit=minutes(loadIdleTimeoutMs);idleTimer=setTimeout(()=>failLoad(`No model-load progress for ${limit} minute${limit===1?'':'s'} · worker stopped`, 'text_model_load_stalled'),loadIdleTimeoutMs);};
  const hardLimit=minutes(loadTimeoutMs);hardTimer=setTimeout(()=>failLoad(`Model load exceeded ${hardLimit} minute${hardLimit===1?'':'s'} · worker stopped`,'text_model_load_timeout'),loadTimeoutMs);resetIdle();
  try{
   const loading=call('load',{model:id},(type:string,value:unknown)=>{if(type==='progress')resetIdle();events?.(type,value);});
   const metrics=await Promise.race([loading,timeout]);if(fault)throw fault;loaded=id;return metrics;
  }catch(error){
   if(error&&typeof error==='object'&&((error as {code?:unknown}).code==='text_model_load_timeout'||(error as {code?:unknown}).code==='text_model_load_stalled')){fail(error as Error);void abort();}
   throw error;
  }finally{if(hardTimer)clearTimeout(hardTimer);if(idleTimer)clearTimeout(idleTimer);}
 },
 async unload(){await call('unload');loaded=null;},abort};
}
