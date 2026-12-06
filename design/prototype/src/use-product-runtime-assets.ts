import {useCallback,useEffect,useRef,useState} from 'react';
import {canReusePreparedRuntime,prepareProductRuntimeAssets,productRuntimeProgressLabel,verifyProductRuntimeAssets,type ProductRuntimeProgress,type ProductRuntimeResult,type ProductRuntimeRole} from './product-runtime-assets.ts';
import {requireVisionWebGPU} from './vision-webgpu.ts';

type RuntimeReady=Partial<Record<ProductRuntimeRole,boolean>>;
type EnsureOptions={
 onProgress?:(progress:ProductRuntimeProgress)=>void;
 onPrepared?:(result:ProductRuntimeResult)=>void;
 signal?:AbortSignal;
 forceCheck?:boolean;
};
type ActiveEnsure={
 generation:number;
 awaitingInitialController:boolean;
};

/** Owns the session-local verification state and cancellation for pinned app runtimes. */
export function useProductRuntimeAssets(){
 const [ready,setReady]=useState<RuntimeReady>({});
 const readyRef=useRef<RuntimeReady>({});
 const [progress,setProgress]=useState('');
 const progressOwner=useRef(0);
 const activeAbort=useRef<AbortController|null>(null);
 const generations=useRef(new Map<ProductRuntimeRole,number>());
 const activeEnsure=useRef(new Map<ProductRuntimeRole,ActiveEnsure>());
 const observedController=useRef<ServiceWorker|null>(typeof navigator!=='undefined'?navigator.serviceWorker?.controller??null:null);
 const begin=useCallback((role:ProductRuntimeRole)=>{
  const generation=(generations.current.get(role)??0)+1;
  generations.current.set(role,generation);
  return generation;
 },[]);
 const isCurrent=useCallback((role:ProductRuntimeRole,generation:number)=>generations.current.get(role)===generation,[]);

 useEffect(()=>{
  const worker=typeof navigator!=='undefined'?navigator.serviceWorker:undefined;
  observedController.current=worker?.controller??null;
  const invalidate=()=>{
   const previous=observedController.current;
   const next=worker?.controller??null;
   observedController.current=next;
   const firstControllerArrival=previous===null&&next!==null;
   for(const role of generations.current.keys()){
    const active=activeEnsure.current.get(role);
    if(firstControllerArrival&&active?.awaitingInitialController){
     active.awaitingInitialController=false;
     continue;
    }
    begin(role);
   }
   readyRef.current={};
   setReady({});
  };
  worker?.addEventListener('controllerchange',invalidate);
  return()=>worker?.removeEventListener('controllerchange',invalidate);
 },[begin]);

 const invalidate=useCallback((role?:ProductRuntimeRole)=>{
  if(role===undefined){
   for(const current of generations.current.keys())begin(current);
   activeEnsure.current.clear();
   readyRef.current={};
   setReady({});
   return;
  }
  begin(role);
  activeEnsure.current.delete(role);
  readyRef.current={...readyRef.current,[role]:undefined};
  setReady(current=>({...current,[role]:undefined}));
 },[begin]);

 const registerAbortController=useCallback((controller:AbortController|null)=>{
  activeAbort.current=controller;
 },[]);

 const cancel=useCallback(()=>{
  const controller=activeAbort.current;
  if(!controller)return false;
  activeAbort.current=null;
  controller.abort();
  return true;
 },[]);

 const reportProgress=useCallback((value:string)=>{
  progressOwner.current+=1;
  setProgress(value);
 },[]);

 const ensure=useCallback(async(role:ProductRuntimeRole,acquire:boolean,options:EnsureOptions={}):Promise<void>=>{
  const {onProgress,onPrepared,signal,forceCheck=false}=options;
  if(canReusePreparedRuntime(readyRef.current[role]===true,forceCheck)&&!onProgress&&!onPrepared&&!signal)return;
  const generation=begin(role);
  const currentController=typeof navigator!=='undefined'?navigator.serviceWorker?.controller??null:null;
  observedController.current=currentController;
  const ensureEntry:ActiveEnsure={generation,awaitingInitialController:acquire&&currentController===null};
  activeEnsure.current.set(role,ensureEntry);
  const progressToken=++progressOwner.current;
  setProgress(`${acquire?'Preparing':'Checking'} ${role} runtime`);
  try{
   let result:ProductRuntimeResult;
   if(acquire){
    const controller=new AbortController();
    activeAbort.current=controller;
    const abort=()=>controller.abort();
    signal?.addEventListener('abort',abort,{once:true});
    try{
     if(signal?.aborted)throw Error('Stopped');
     if(role==='vision')await requireVisionWebGPU((globalThis.navigator as Navigator&{gpu?:{requestAdapter:(options?:{powerPreference?:'low-power'|'high-performance'})=>Promise<unknown|null>}}|undefined)?.gpu,8000,controller.signal);
     result=await prepareProductRuntimeAssets(role,{signal:controller.signal,onProgress:value=>{if(isCurrent(role,generation)){if(progressOwner.current===progressToken)setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
    }finally{
     signal?.removeEventListener('abort',abort);
     if(activeAbort.current===controller)activeAbort.current=null;
    }
   }else{
    result=await verifyProductRuntimeAssets(role,{signal,onProgress:value=>{if(isCurrent(role,generation)){if(progressOwner.current===progressToken)setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
   }
   if(isCurrent(role,generation)){
    readyRef.current={...readyRef.current,[role]:true};
    setReady(current=>({...current,[role]:true}));
    onPrepared?.(result);
   }
  }catch(error){
   if(isCurrent(role,generation)){
    readyRef.current={...readyRef.current,[role]:false};
    setReady(current=>({...current,[role]:false}));
   }
   throw error;
  }finally{
   if(activeEnsure.current.get(role)===ensureEntry)activeEnsure.current.delete(role);
   if(progressOwner.current===progressToken)setProgress('');
  }
 },[begin,isCurrent]);

 const verify=useCallback(async(role:ProductRuntimeRole,options:Pick<EnsureOptions,'onProgress'|'signal'|'forceCheck'>={}):Promise<ProductRuntimeResult|undefined>=>{
  if(canReusePreparedRuntime(readyRef.current[role]===true,options.forceCheck))return;
  const ensureActiveAtStart=activeEnsure.current.has(role);
  const generation=ensureActiveAtStart?undefined:begin(role);
  try{
   const result=await verifyProductRuntimeAssets(role,{signal:options.signal,onProgress:value=>{if(generation!==undefined&&isCurrent(role,generation))options.onProgress?.(value);}});
   if(generation!==undefined&&isCurrent(role,generation)&&!activeEnsure.current.has(role)){
    readyRef.current={...readyRef.current,[role]:true};
    setReady(current=>({...current,[role]:true}));
   }
   return result;
  }catch(error){
   if(generation!==undefined&&isCurrent(role,generation)&&!activeEnsure.current.has(role)){
    readyRef.current={...readyRef.current,[role]:false};
    setReady(current=>({...current,[role]:false}));
   }
   throw error;
  }
 },[begin,isCurrent]);

 return {ready,progress,ensure,verify,invalidate,registerAbortController,cancel,reportProgress};
}
