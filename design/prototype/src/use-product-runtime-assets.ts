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

/** Owns the session-local verification state and cancellation for pinned app runtimes. */
export function useProductRuntimeAssets(){
 const [ready,setReady]=useState<RuntimeReady>({});
 const readyRef=useRef(ready);
 readyRef.current=ready;
 const [progress,setProgress]=useState('');
 const activeAbort=useRef<AbortController|null>(null);
 const generations=useRef(new Map<ProductRuntimeRole,number>());
 const begin=useCallback((role:ProductRuntimeRole)=>{
  const generation=(generations.current.get(role)??0)+1;
  generations.current.set(role,generation);
  return generation;
 },[]);
 const isCurrent=useCallback((role:ProductRuntimeRole,generation:number)=>generations.current.get(role)===generation,[]);

 useEffect(()=>{
  const worker=navigator.serviceWorker;
  const invalidate=()=>{
   for(const role of generations.current.keys())begin(role);
   setReady({});
  };
  worker?.addEventListener('controllerchange',invalidate);
  return()=>worker?.removeEventListener('controllerchange',invalidate);
 },[begin]);

 const invalidate=useCallback((role?:ProductRuntimeRole)=>{
  if(role===undefined){
   for(const current of generations.current.keys())begin(current);
   setReady({});
   return;
  }
  begin(role);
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

 const reportProgress=useCallback((value:string)=>setProgress(value),[]);

 const ensure=useCallback(async(role:ProductRuntimeRole,acquire:boolean,options:EnsureOptions={}):Promise<void>=>{
  const {onProgress,onPrepared,signal,forceCheck=false}=options;
  if(canReusePreparedRuntime(readyRef.current[role]===true,forceCheck)&&!onProgress&&!onPrepared&&!signal)return;
  const generation=begin(role);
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
     result=await prepareProductRuntimeAssets(role,{signal:controller.signal,onProgress:value=>{if(isCurrent(role,generation)){setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
    }finally{
     signal?.removeEventListener('abort',abort);
     if(activeAbort.current===controller)activeAbort.current=null;
    }
   }else{
    result=await verifyProductRuntimeAssets(role,{signal,onProgress:value=>{if(isCurrent(role,generation)){setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
   }
   if(isCurrent(role,generation)){setReady(current=>({...current,[role]:true}));onPrepared?.(result);}
  }catch(error){
   if(isCurrent(role,generation))setReady(current=>({...current,[role]:false}));
   throw error;
  }finally{
   if(isCurrent(role,generation))setProgress('');
  }
 },[begin,isCurrent]);

 const verify=useCallback(async(role:ProductRuntimeRole,options:Pick<EnsureOptions,'onProgress'|'signal'|'forceCheck'>={}):Promise<ProductRuntimeResult|undefined>=>{
  if(canReusePreparedRuntime(readyRef.current[role]===true,options.forceCheck))return;
  const generation=begin(role);
  try{
   const result=await verifyProductRuntimeAssets(role,{signal:options.signal,onProgress:value=>{if(isCurrent(role,generation))options.onProgress?.(value);}});
   if(isCurrent(role,generation))setReady(current=>({...current,[role]:true}));
   return result;
  }catch(error){
   if(isCurrent(role,generation))setReady(current=>({...current,[role]:false}));
   throw error;
  }
 },[begin,isCurrent]);

 return {ready,progress,ensure,verify,invalidate,registerAbortController,cancel,reportProgress};
}
