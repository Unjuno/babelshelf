import {
 canReusePreparedRuntime, isRuntimeMissing, prepareProductRuntimeAssets, productRuntimeProgressLabel, verifyProductRuntimeAssets,
 type ProductRuntimeProgress, type ProductRuntimeResult, type ProductRuntimeRole, type ProductRuntimeState,
} from './product-runtime-assets.ts';
import {requireVisionWebGPU} from './vision-webgpu.ts';

type Options={
 onProgress?:(progress:ProductRuntimeProgress)=>void;
 onPrepared?:(result:ProductRuntimeResult)=>void;
 signal?:AbortSignal;
 forceCheck?:boolean;
};
type Request={
 controller:AbortController;
 acquire:boolean;
 foreground:boolean;
 observers:Set<(value:ProductRuntimeProgress)=>void>;
 label:string;
 result:Promise<ProductRuntimeResult>;
};
type Status=Partial<Record<ProductRuntimeRole,ProductRuntimeState>>;
export type RuntimeSnapshot={status:Status;progress:string};

const runtimeIO={
 prepare:prepareProductRuntimeAssets,
 verify:verifyProductRuntimeAssets,
 checkVision:(signal:AbortSignal)=>requireVisionWebGPU(
  (globalThis.navigator as Navigator&{gpu?:Parameters<typeof requireVisionWebGPU>[0]}|undefined)?.gpu,8000,signal),
};
const stopped=()=>Object.assign(Error('Stopped'),{code:'stopped'});

/** One session per app instance. A role's in-flight request owns its status until
 * it finishes or is detached. Reads do not wait for a React render to see a change. */
export function createProductRuntimeSession(publish:(view:RuntimeSnapshot)=>void,io=runtimeIO){
 const active=new Map<ProductRuntimeRole,Request>();
 let status:Status={};

 function emit(){
  let progress='';
  for(const request of active.values())if(request.label)progress=request.label;
  publish({status,progress});
 }

 function detach(role:ProductRuntimeRole,reason:Error){
  const request=active.get(role);
  active.delete(role);
  status={...status,[role]:undefined};
  request?.controller.abort(reason);
 }

 function stopRequest(role:ProductRuntimeRole){
  detach(role,stopped());
  // Clearing this status would make Settings immediately repeat the canceled check.
  status[role]='unavailable';
 }

 function invalidate(role?:ProductRuntimeRole){
  if(role!==undefined)detach(role,stopped());
  else{
   for(const key of active.keys())detach(key,stopped());
   status={};
  }
  emit();
 }

 function observe(worker:ServiceWorkerContainer|undefined){
  let previous=worker?.controller;
  function changed(){
   const initialClaim=!previous&&!!worker?.controller;
   previous=worker?.controller;
   status={};
   for(const [role,request] of active){
    // Explicit preparation can be waiting for this first controller to arrive.
    if(initialClaim&&request.acquire)status[role]='checking';
    else detach(role,Object.assign(Error('App worker changed · retry'),{code:'runtime-unavailable'}));
   }
   emit();
  }
  worker?.addEventListener('controllerchange',changed);
  return ()=>{
   worker?.removeEventListener('controllerchange',changed);
   for(const key of active.keys())detach(key,stopped());
   status={};
  };
 }

 function cancel(){
  let canceled=false;
  for(const [role,request] of active){
   // A background Settings probe must never consume Stop intended for a model.
   if(!request.label)continue;
   stopRequest(role);
   canceled=true;
  }
  if(canceled)emit();
  return canceled;
 }

 function start(role:ProductRuntimeRole,acquire:boolean,foreground:boolean,options:Options){
  const {onProgress,signal}=options;
  const controller=new AbortController();
  const abort=()=>{
   if(active.get(role)===request){stopRequest(role);emit();}
  };
  signal?.addEventListener('abort',abort,{once:true});
  const progress=(value:ProductRuntimeProgress)=>{
   if(active.get(role)!==request||controller.signal.aborted)return;
   if(request.label){
    request.label=productRuntimeProgressLabel(value);
    emit();
   }
   for(const notify of [...request.observers])notify(value);
   onProgress?.(value);
  };
  // Register before invoking any worker or preflight, including synchronous failures.
  const request:Request={
   controller,acquire,foreground,observers:new Set(),label:foreground?(acquire?'Preparing ':'Checking ')+role+' runtime':'',
   result:Promise.resolve().then(async()=>{
    try{
     controller.signal.throwIfAborted();
     if(acquire&&role==='vision')await io.checkVision(controller.signal);
     controller.signal.throwIfAborted();
     const run=acquire?io.prepare:io.verify;
     const result=await run(role,{signal:controller.signal,onProgress:progress});
     controller.signal.throwIfAborted();
     status={...status,[role]:'ready'};
     options.onPrepared?.(result);
     return result;
    }catch(error){
     if(active.get(role)===request)status={...status,[role]:isRuntimeMissing(error)?'missing':'unavailable'};
     throw controller.signal.aborted?controller.signal.reason:error;
    }finally{
     signal?.removeEventListener('abort',abort);
     if(active.get(role)===request){
      active.delete(role);
      emit();
     }
    }
   }),
  };
  active.set(role,request);
  status={...status,[role]:'checking'};
  emit();
  return request.result;
 }

 // Passive observers join the actual outcome. They never start a download.
 function verify(role:ProductRuntimeRole,{forceCheck=false}={}):Promise<ProductRuntimeResult|undefined>{
  const pending=active.get(role);
  if(pending)return pending.result;
  if(canReusePreparedRuntime(status[role]==='ready',forceCheck))return Promise.resolve(undefined);
  return start(role,false,false,{});
 }

 // A local check can observe a transfer, but owns neither its cancellation nor its download bytes.
 async function join(role:ProductRuntimeRole,request:Request,{signal,onProgress,onPrepared}:Options){
  const notify=(value:ProductRuntimeProgress)=>{
   if(!request.observers.has(notify))return;
   try{onProgress?.(value);}catch{/* A display failure must not affect other observers. */}
  };
  const leave=()=>{
   signal?.removeEventListener('abort',abort);
   if(!request.observers.delete(notify))return;
   if(active.get(role)===request&&!request.foreground&&!request.observers.size){
    request.label='';
    emit();
   }
  };
  const abort=()=>{leave();cancelWait(stopped());};
  let cancelWait:(reason:Error)=>void;
  request.observers.add(notify);
  try{
   const result=await new Promise<ProductRuntimeResult>((resolve,reject)=>{
    cancelWait=reject;
    signal?.addEventListener('abort',abort,{once:true});
    request.result.then(resolve,reject);
    if(!request.label){
     request.label='Checking '+role+' runtime';
     emit();
    }
   });
   if(signal?.aborted)throw stopped();
   onPrepared?.(request.acquire?{...result,downloadedBytes:0}:result);
  }finally{leave();}
 }

 async function ensure(role:ProductRuntimeRole,acquire:boolean,options:Options={}):Promise<void>{
  const {onProgress,onPrepared,signal,forceCheck=false}=options;
  if(signal?.aborted)throw stopped();
  const pending=active.get(role);
  const simple=!onProgress&&!onPrepared&&!signal;
  if(pending&&!acquire)return join(role,pending,options);
  if(simple&&canReusePreparedRuntime(status[role]==='ready',forceCheck))return;
  if(pending)detach(role,stopped());
  await start(role,acquire,true,options);
 }

 return {observe,ensure,verify,invalidate,cancel};
}
