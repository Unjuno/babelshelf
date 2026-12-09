import {useEffect,useRef,useState} from 'react';
import {VisionClient} from './vision-control';
import {inferenceLeaseManager} from './inference-lease';
import {customVisionReady,importCustomVisionModel} from './custom-vision-assets.ts';
import type {CustomVisionModel} from './model-registry-contract.ts';

const builtinVision='lfm25-vl-450m-q4f16';
const isStoppedError=(error:unknown)=>error instanceof Error&&(error.name==='AbortError'||error.message==='Stopped');

export function useVision(model:string,customModels:readonly CustomVisionModel[]=[],beforeDescribe?:(check:()=>void)=>Promise<void>){
 const before=useRef(beforeDescribe);before.current=beforeDescribe;
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[progress,setProgress]=useState('');
 const client=useRef<VisionClient|null>(null),importAbort=useRef<AbortController|null>(null);client.current??=new VisionClient(()=>new Worker(new URL('./vision-worker.ts',import.meta.url),{type:'module'}),(active,text)=>{setBusy(active||Boolean(importAbort.current));if(text)setProgress(text);},async check=>{check();await before.current?.(check);check();},()=>inferenceLeaseManager.acquire('Vision'),()=>new Worker(new URL('./vision-assets-worker.ts',import.meta.url),{type:'module'}));
 const customModel=customModels.find(item=>item.id===model),customModelId=customModel?.id??'';
 const activeSelection=useRef({model,customModelId,revision:customModel?.revision});
 activeSelection.current={model,customModelId,revision:customModel?.revision};
 const sameSelection=(snapshot:{model:string;customModelId:string;revision:string|undefined})=>activeSelection.current.model===snapshot.model&&activeSelection.current.customModelId===snapshot.customModelId&&activeSelection.current.revision===snapshot.revision;
 useEffect(()=>{let alive=true;setReady(false);if(!model){client.current!.stop();return()=>{alive=false;};}client.current!.statusWhenIdle({model,customModel},()=>alive).then(value=>{if(alive)setReady(value.ready===true);}).catch(()=>{if(alive)setReady(false);});return()=>{alive=false;client.current!.stop();importAbort.current?.abort();};},[model,customModelId,customModel?.revision]);
 const describe=async(values:Record<string,unknown>)=>{
  if(!model)throw Error('Vision model not configured');
  const snapshot={model,customModelId,revision:customModel?.revision};
  const result=await client.current!.callAfterStatus('describe',{...values,model,...(customModel?{customModel}:{})});
  if(!sameSelection(snapshot))throw Error('Vision selection changed');
  return result;
 };
 const checkFiles=async()=>{const result=await client.current!.callAfterStatus('status',{model,customModel});return result.ready===true;};
 const prepare=async(allowNetwork:boolean,localFiles?:File[])=>{
  const snapshot={model,customModelId,revision:customModel?.revision};
  const wasReady=ready;
  if(model===builtinVision){
   setReady(false);
   try{
    await client.current!.callAfterStatus('prepare',{model,allowNetwork,localFiles});
    if(sameSelection(snapshot)){setReady(true);setProgress('Verified');}
   }catch(error){
    if(sameSelection(snapshot)&&isStoppedError(error))setReady(wasReady);
    throw error;
   }
   return;
  }
  if(!customModel)throw Error('Vision model not configured');
  importAbort.current?.abort();
  setReady(false);setBusy(true);const controller=new AbortController();importAbort.current=controller;
  try{
   if(localFiles?.length)await importCustomVisionModel({model:customModel,files:localFiles,status:'execution-not-tested'},controller.signal,text=>{if(!controller.signal.aborted&&importAbort.current===controller&&sameSelection(snapshot))setProgress(text);});
   else if(sameSelection(snapshot))setProgress('Verifying local Vision files');
   controller.signal.throwIfAborted();const verified=await customVisionReady(customModel,controller.signal);controller.signal.throwIfAborted();if(!verified)throw Error(localFiles?.length?'Custom Vision files could not be verified':'Custom Vision files missing · choose the package again');
   if(sameSelection(snapshot)&&importAbort.current===controller){setReady(true);setProgress('Files verified · execution not tested');}
  }catch(error){
   if(sameSelection(snapshot)&&(!importAbort.current||importAbort.current===controller)&&isStoppedError(error))setReady(wasReady);
   throw error;
  }
  finally{if(importAbort.current===controller){importAbort.current=null;setBusy(false);}}
 };
 return {ready,busy,progress,checkFiles,stop:()=>{importAbort.current?.abort();importAbort.current=null;setBusy(false);client.current!.stop();},prepare,describe:async(image:Blob,prompt:string)=>{if(!ready)throw Error('Vision model not prepared');return describe({image,prompt});},describeFrames:async(images:Blob[],prompt:string)=>{if(!ready)throw Error('Vision model not prepared');return describe({images,prompt});}};
}
