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
 const activeAborts=useRef(new Map<ProductRuntimeRole,AbortController>());
 const hadController=useRef(Boolean((globalThis as {navigator?:{serviceWorker?:{controller?:unknown}}}|undefined)?.navigator?.serviceWorker?.controller));
 const generations=useRef(new Map<ProductRuntimeRole,number>());
 const begin=useCallback((role:ProductRuntimeRole)=>{
  const generation=(generations.current.get(role)??0)+1;
  generations.current.set(role,generation);
  return generation;
 },[]);
 const isCurrent=useCallback((role:ProductRuntimeRole,generation:number)=>generations.current.get(role)===generation,[]);

 useEffect(()=>{
  const worker=(globalThis as {navigator?:Navigator}|undefined)?.navigator?.serviceWorker;
  const invalidate=()=>{
   const hasController=Boolean(worker?.controller);
   const initialClaim=!hadController.current&&hasController;
   hadController.current=hasController;
   for(const role of generations.current.keys()){
    if(initialClaim&&activeAborts.current.has(role))continue;
    begin(role);
   }
   if(initialClaim&&activeAborts.current.size>0){
    setReady(current=>{
     const next:RuntimeReady={};
     for(const role of activeAborts.current.keys())if(current[role]!==undefined)next[role]=current[role];
     return next;
    });
    return;
   }
   setReady({});
  };
  worker?.addEventListener('controllerchange',invalidate);
  return()=>worker?.removeEventListener('controllerchange',invalidate);
 },[begin]);

 useEffect(()=>()=>{
  for(const role of generations.current.keys())generations.current.set(role,(generations.current.get(role)??0)+1);
  const controllers=[...activeAborts.current.values()];
  activeAborts.current.clear();
  for(const controller of controllers)controller.abort();
 },[]);

 const invalidate=useCallback((role?:ProductRuntimeRole)=>{
  if(role===undefined){
   for(const current of generations.current.keys())begin(current);
   const controllers=[...activeAborts.current.values()];
   activeAborts.current.clear();
   for(const controller of controllers)controller.abort();
   setReady({});
   return;
  }
  begin(role);
  const controller=activeAborts.current.get(role);
  if(controller){activeAborts.current.delete(role);controller.abort();}
  setReady(current=>({...current,[role]:undefined}));
 },[begin]);

 const cancel=useCallback(()=>{
  if(!activeAborts.current.size)return false;
  const controllers=[...activeAborts.current.values()];
  activeAborts.current.clear();
  for(const controller of controllers)controller.abort();
  return true;
 },[]);

 const ensure=useCallback(async(role:ProductRuntimeRole,acquire:boolean,options:EnsureOptions={}):Promise<void>=>{
  const {onProgress,onPrepared,signal,forceCheck=false}=options;
  if(canReusePreparedRuntime(readyRef.current[role]===true,forceCheck)&&!onProgress&&!onPrepared&&!signal)return;
  const generation=begin(role);
  setProgress(`${acquire?'Preparing':'Checking'} ${role} runtime`);
  activeAborts.current.get(role)?.abort();
  const controller=new AbortController();
  activeAborts.current.set(role,controller);
  const abort=()=>controller.abort();
  signal?.addEventListener('abort',abort,{once:true});
  try{
   let result:ProductRuntimeResult;
   if(signal?.aborted)throw Error('Stopped');
   if(acquire){
    if(role==='vision')await requireVisionWebGPU((globalThis.navigator as Navigator&{gpu?:{requestAdapter:(options?:{powerPreference?:'low-power'|'high-performance'})=>Promise<unknown|null>}}|undefined)?.gpu,8000,controller.signal);
    result=await prepareProductRuntimeAssets(role,{signal:controller.signal,onProgress:value=>{if(isCurrent(role,generation)){setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
   }else{
    result=await verifyProductRuntimeAssets(role,{signal:controller.signal,onProgress:value=>{if(isCurrent(role,generation)){setProgress(productRuntimeProgressLabel(value));onProgress?.(value);}}});
   }
   if(isCurrent(role,generation)){setReady(current=>({...current,[role]:true}));onPrepared?.(result);}
  }catch(error){
   if(isCurrent(role,generation))setReady(current=>({...current,[role]:false}));
   throw error;
  }finally{
   signal?.removeEventListener('abort',abort);
   if(activeAborts.current.get(role)===controller)activeAborts.current.delete(role);
   if(isCurrent(role,generation))setProgress('');
  }
 },[begin,isCurrent]);

 const verify=useCallback(async(role:ProductRuntimeRole,options:Pick<EnsureOptions,'onProgress'|'signal'|'forceCheck'>={}):Promise<ProductRuntimeResult|undefined>=>{
  if(activeAborts.current.has(role))return undefined;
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

 return {ready,progress,ensure,verify,invalidate,cancel};
}
