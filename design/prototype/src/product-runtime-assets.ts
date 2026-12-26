export type ProductRuntimeRole='text-wllama'|'text-lfm3'|'text-lfm-check'|'decision'|'speech'|'vision'|'search'|'ocr'|'pdf'|'custom-tools';
export type ProductRuntimeState='checking'|'ready'|'missing'|'unavailable';
const runtimeLabels:Record<ProductRuntimeRole,string>={'text-wllama':'GGUF text runtime','text-lfm3':'LFM3 WebGPU runtime','text-lfm-check':'LFM text checker',decision:'Decision runtime',speech:'Speech runtime',vision:'Vision runtime',search:'Semantic Search runtime',ocr:'OCR runtime',pdf:'PDF reader runtime','custom-tools':'Custom tool runtime'};
export type ProductRuntimeProgress={status:'progress';role:ProductRuntimeRole;completed:number;total:number;bytes:number;totalBytes?:number};
export type ProductRuntimeResult={status:'prepared';role:ProductRuntimeRole;assets:number;bytes:number;downloadedBytes?:number};
/** Show useful movement while one large runtime asset is still streaming. */
export function productRuntimeProgressLabel(progress:ProductRuntimeProgress){
 if(!Number.isSafeInteger(progress.completed)||progress.completed<0||!Number.isSafeInteger(progress.total)||progress.total<1||progress.completed>progress.total||!Number.isSafeInteger(progress.bytes)||progress.bytes<0||(progress.totalBytes!==undefined&&(!Number.isSafeInteger(progress.totalBytes)||progress.totalBytes<1||progress.bytes>progress.totalBytes)))throw Error('Invalid runtime progress');
 const megabytes=Math.floor(progress.bytes/100000)/10;
 if(progress.totalBytes===undefined)return `Runtime · ${progress.completed}/${progress.total} · ${megabytes.toFixed(1)} MB read`;
 const totalMegabytes=Math.floor(progress.totalBytes/100000)/10,percent=Math.min(100,Math.floor(progress.bytes/progress.totalBytes*100));
 return `Runtime · ${percent}% · ${megabytes.toFixed(1)} / ${totalMegabytes.toFixed(1)} MB`;
}
export const PRODUCT_RUNTIME_FAILURE_CODES=['invalid-request','runtime-unavailable','runtime-messaging-unavailable','runtime-invalid-response','runtime-timeout','runtime-assets-unavailable','runtime-not-prepared','downloads-off','runtime-http-error','runtime-network-error','runtime-integrity-error','runtime-storage-error','runtime-setup-error','stopped'] as const;
export type ProductRuntimeFailureCode=typeof PRODUCT_RUNTIME_FAILURE_CODES[number];
type RuntimeReply=ProductRuntimeProgress|ProductRuntimeResult|{status:'failed';error:string;code?:ProductRuntimeFailureCode;downloadedBytes?:number;totalBytes?:number;missingBytes?:number};
type RuntimeWorker={postMessage:(message:unknown,transfer?:Transferable[])=>void};
type RuntimeOptions=NonNullable<Parameters<typeof prepareProductRuntimeAssets>[1]>;

export function isRuntimeMissing(error:unknown){
 return !!error&&typeof error==='object'&&'code' in error&&error.code==='runtime-not-prepared';
}
export type RuntimeSetupEstimate={ready:boolean;bytes:number};
/** Local checks reveal an upper bound from the controlling build. Older
 * workers may omit the size. Do not reinterpret transport errors as a miss. */
export async function runtimeSetupEstimate(role:ProductRuntimeRole,verify:(role:ProductRuntimeRole)=>Promise<unknown>):Promise<RuntimeSetupEstimate>{
 try{await verify(role);return {ready:true,bytes:0};}
 catch(error){
  if(!isRuntimeMissing(error))throw error;
  const {missingBytes,totalBytes}=error as {missingBytes?:number;totalBytes?:number};
  return {ready:false,bytes:missingBytes??totalBytes??0};
 }
}

/** Only a confirmed cache miss justifies the Full-cycle transition from local verification to acquisition. */
export function shouldAcquireRuntimeAfterVerification(error:unknown,downloads:boolean,online:boolean){
 return downloads&&online&&isRuntimeMissing(error);
}
/** Reuse a runtime verified in this app session unless the user explicitly asks to check it. */
export function canReusePreparedRuntime(ready:boolean,forceCheck=false){return ready&&!forceCheck;}

// Runtime files are a separate prerequisite and must be ready before model
// acquisition begins. Local GGUF imports remain storage-only; runtime is still
// checked before the model can execute.
export async function prepareTextAssets(options:{role:ProductRuntimeRole|null;downloads:boolean;verifyOnly:boolean;hasLocalFiles:boolean;ensureRuntime:(role:ProductRuntimeRole,allowNetwork:boolean)=>Promise<unknown>;prepare:()=>Promise<unknown>;verify:()=>Promise<unknown>}){
 const localGguf=(options.verifyOnly||options.hasLocalFiles&&!options.downloads)&&(options.role==='text-lfm3'||options.role==='text-wllama');
 if(options.role&&!localGguf)await options.ensureRuntime(options.role,options.downloads&&!options.verifyOnly);
 if(options.verifyOnly)await options.verify();else await options.prepare();
}

export function runtimeRoleForModelEngine(engine:string|undefined|null):ProductRuntimeRole|null{
 if(engine==='wllama-cpu-count'||engine==='wllama-qwen3-cpu'||engine==='wllama-qwen3'||engine==='wllama-lfm2')return 'text-wllama';
 if(engine==='wllama-lfm3')return 'text-lfm3';
 return null;
}
export function runtimeRoleForPreparation(role:'text'|'decision'|'speech'|'vision'|'search'|'ocr'|'pdf'):ProductRuntimeRole|null{
 return role==='text'?null:role;
}

export function productRuntimeAssetInput(role:ProductRuntimeRole,allowNetwork:boolean){
 if(!Object.hasOwn(runtimeLabels,role))throw Error('Unknown app runtime role');
 return {source:{name:runtimeLabels[role]},role:'runtime',feature:role,runtime:{name:'BabelShelf app assets',revision:'build-pinned'},allowNetwork,method:allowNetwork?'explicit-preparation':'local-only'} as const;
}

type RuntimeRequestOptions={worker?:RuntimeWorker|null;signal?:AbortSignal;operationId?:string;onProgress?:(progress:ProductRuntimeProgress)=>void;makeChannel?:()=>MessageChannel;timeoutMs?:number;maxDurationMs?:number;controllerTimeoutMs?:number};
const codedError=(message:string,code:ProductRuntimeFailureCode)=>Object.assign(Error(message),{code});
/** An explicit preparation may precede the initial app worker taking control.
 * Observe that existing lifecycle only; never register, update or retry assets.
 */
function waitForRuntimeController(container:ServiceWorkerContainer,signal:AbortSignal|undefined,timeoutMs:number){
 return new Promise<ServiceWorker>((resolve,reject)=>{
  let settled=false;const deadline=Date.now()+timeoutMs;
  const finish=(error?:Error,worker?:ServiceWorker)=>{
   if(settled)return;settled=true;clearTimeout(timer);container.removeEventListener('controllerchange',check);signal?.removeEventListener('abort',abort);
   if(error)reject(error);else resolve(worker!);
  };
  const abort=()=>finish(codedError('Stopped','stopped'));
  const check=()=>{
   if(settled)return;if(signal?.aborted)return abort();
   if(Date.now()>=deadline)return finish(codedError('App worker start timed out · retry preparation','runtime-timeout'));
   const worker=container.controller;if(worker)finish(undefined,worker);
  };
  const timer=setTimeout(()=>finish(codedError('App worker start timed out · retry preparation','runtime-timeout')),timeoutMs);
  container.addEventListener('controllerchange',check);
  if(!settled)signal?.addEventListener('abort',abort,{once:true});
  // Covers control/Stop arriving between the caller's read and subscription.
  check();
 });
}
/** Prepare or inspect only the selected, build-pinned runtime. */
async function requestProductRuntime(role:ProductRuntimeRole,acquire:boolean,options:RuntimeRequestOptions){
 if(!Object.hasOwn(runtimeLabels,role))return Promise.reject(Error('Unknown app runtime role'));
 const explicitWorker=Object.hasOwn(options,'worker'),container=!explicitWorker&&typeof navigator!=='undefined'?navigator.serviceWorker:undefined;
 let worker=explicitWorker?options.worker:container?.controller;
 if(!worker&&acquire&&!explicitWorker&&container){
  // First installation may still be precaching the app shell while an
  // explicit runtime preparation is waiting for the page to become controlled.
  // Give that browser-owned install a bounded window before asking the user to retry.
  const timeoutMs=options.controllerTimeoutMs??30000;
  if(!Number.isFinite(timeoutMs)||timeoutMs<1||timeoutMs>60000)return Promise.reject(codedError('Invalid app worker start timeout','runtime-setup-error'));
  worker=await waitForRuntimeController(container,options.signal,timeoutMs);
 }
 if(!worker)return Promise.reject(codedError('App runtime unavailable · reopen the installed app','runtime-unavailable'));
 if(options.signal?.aborted)return Promise.reject(codedError('Stopped','stopped'));
 const operationId=options.operationId??globalThis.crypto?.randomUUID?.()??`asset-${Date.now()}-${Math.random().toString(36).slice(2)}`;
 const timeoutMs=options.timeoutMs??(acquire?300000:60000);
 const maxDurationMs=options.maxDurationMs??(acquire?600000:180000);
 if(!Number.isFinite(timeoutMs)||timeoutMs<1||!Number.isFinite(maxDurationMs)||maxDurationMs<1)return Promise.reject(codedError('Invalid runtime timeout','runtime-setup-error'));
 let channel:MessageChannel;
 try{channel=options.makeChannel?.()??new MessageChannel();}catch{return Promise.reject(codedError('App runtime messaging unavailable','runtime-messaging-unavailable'));}
 return new Promise<ProductRuntimeResult>((resolve,reject)=>{
  let settled=false,watchdog:ReturnType<typeof setTimeout>,idleDeadline=Date.now()+timeoutMs;
  const maxDeadline=Date.now()+maxDurationMs;
  const cancel=()=>{try{worker.postMessage({type:'cancel-product-assets',operationId},[]);}catch{}};
  const onResume=()=>{if(!expireIfDue())armWatchdog();};
  const finish=(error?:Error,result?:ProductRuntimeResult)=>{if(settled)return;settled=true;clearTimeout(watchdog);options.signal?.removeEventListener('abort',abort);if(typeof document!=='undefined')document.removeEventListener('visibilitychange',onResume);if(typeof window!=='undefined')window.removeEventListener('focus',onResume);channel.port1.close();if(error)reject(error);else resolve(result!);};
  const abort=()=>{cancel();finish(codedError('Stopped','stopped'));};
  const expireIfDue=()=>{
   const now=Date.now();
   if(now>=maxDeadline){cancel();finish(codedError('Runtime preparation exceeded the maximum duration · retry','runtime-timeout'));return true;}
   if(now>=idleDeadline){cancel();finish(codedError('Runtime check timed out · retry','runtime-timeout'));return true;}
   return false;
  };
  const armWatchdog=()=>{if(settled)return;clearTimeout(watchdog);const remaining=Math.max(0,Math.min(idleDeadline,maxDeadline)-Date.now());watchdog=setTimeout(()=>{if(!expireIfDue())armWatchdog();},remaining);};
  const arm=()=>{idleDeadline=Date.now()+timeoutMs;armWatchdog();};
  const invalid=()=>{cancel();finish(codedError('Invalid app runtime response','runtime-invalid-response'));};
  channel.port1.onmessage=event=>{
   if(settled)return;
   if(expireIfDue())return;
   const reply=event.data;
   if(!reply||typeof reply!=='object')return invalid();
    if(reply.status==='progress'){
    if(reply.role!==role||!Number.isSafeInteger(reply.completed)||!Number.isSafeInteger(reply.total)||reply.completed<0||reply.total<1||reply.total<reply.completed||!Number.isSafeInteger(reply.bytes)||reply.bytes<0||(reply.totalBytes!==undefined&&(!Number.isSafeInteger(reply.totalBytes)||reply.totalBytes<1||reply.bytes>reply.totalBytes)))return invalid();
    arm();try{options.onProgress?.(reply);}catch{/* UI observers cannot strand the worker job. */}return;
   }
   if(reply.status==='failed'){
    if(typeof reply.error!=='string'||!reply.error||(reply.code!==undefined&&!PRODUCT_RUNTIME_FAILURE_CODES.includes(reply.code))||
     (reply.downloadedBytes!==undefined&&(!Number.isSafeInteger(reply.downloadedBytes)||reply.downloadedBytes<0))||
     (reply.totalBytes!==undefined&&(!Number.isSafeInteger(reply.totalBytes)||reply.totalBytes<1))||
     (reply.missingBytes!==undefined&&(acquire||reply.code!=='runtime-not-prepared'||reply.totalBytes===undefined||
      !Number.isSafeInteger(reply.missingBytes)||reply.missingBytes<1||reply.missingBytes>reply.totalBytes)))return invalid();
    const error=codedError(reply.error,reply.code??'runtime-setup-error');
    if(reply.downloadedBytes!==undefined)Object.assign(error,{downloadedBytes:reply.downloadedBytes});
    if(reply.totalBytes!==undefined)Object.assign(error,{totalBytes:reply.totalBytes});
    if(reply.missingBytes!==undefined)Object.assign(error,{missingBytes:reply.missingBytes});
    finish(error);return;
   }
   if(reply.status!=='prepared'||reply.role!==role||!Number.isSafeInteger(reply.assets)||reply.assets<1||!Number.isSafeInteger(reply.bytes)||reply.bytes<0||(reply.downloadedBytes!==undefined&&(!Number.isSafeInteger(reply.downloadedBytes)||reply.downloadedBytes<0||reply.downloadedBytes>reply.bytes)))return invalid();
   finish(undefined,reply);
  };
  options.signal?.addEventListener('abort',abort,{once:true});
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',onResume);
  if(typeof window!=='undefined')window.addEventListener('focus',onResume);
  armWatchdog();
  try{worker.postMessage({type:'prepare-product-assets',role,operationId,acquire},[channel.port2]);}catch(error){finish(codedError(error instanceof Error?error.message:'Could not start app runtime preparation','runtime-messaging-unavailable'));}
 });
}
/** Prepares only a build-pinned feature runtime through the controlled product worker. */
export function prepareProductRuntimeAssets(role:ProductRuntimeRole,options:RuntimeRequestOptions={}){
 return requestProductRuntime(role,true,options);
}
/** Confirms an already cached feature runtime without permitting any network acquisition. */
export function verifyProductRuntimeAssets(role:ProductRuntimeRole,options:RuntimeRequestOptions={}){
 return requestProductRuntime(role,false,options);
}
