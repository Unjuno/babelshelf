import {createQwen3TextBackend} from './qwen3-text-backend';
import {customQwen3Models,describeQwen3Text} from './qwen3-text-manifest';
import {createLfm3TextBackend} from './lfm3-text-backend';
import {customLfm3TextModels,describeLfm3Text,lfm3TextModels} from './lfm3-text-manifest';
import {runtimeStatus} from './runtime-status';
import type {TextWork} from './LiveTextWork';
import {textExecutionRoute} from './text-execution-route';
import './fast-hash';
import type {EngineGenerationFormat,TextRuntime} from './text-inference-contract.ts';
import type {RuntimeGenerationProgress} from './runtime-metrics-contract.ts';
import {TextEngineRouter} from './text-engine-router';
import {combinedLocalTextManifest as combinedTextManifest,lfmTextModels,describeLfmText} from './lfm-text-manifest';
import {createLfmTextBackend} from './lfm-text-backend';
import {createTextInference} from './text-inference';
import {useEffect,useRef,useState} from 'react';
import {inferenceLeaseManager,type InferenceLease} from './inference-lease';
import {settings} from './app-settings';
// @ts-expect-error Shared baseline worker controller is JavaScript.
import {Engine} from '../../../dist/engine.js';
import type {CustomLocalModel} from './model-registry-contract.ts';
// @ts-expect-error Shared strict manifest builder is JavaScript.
import {withLocalModels} from '../../../dist/local-model-manifest.js';
import baseManifest from '../../../dist/model-manifest.json';
function createLfm3Registration(records:CustomLocalModel[],contextTokens:number,testContextTokens?:number){
 const configured=records.filter(model=>model.engine==='wllama-lfm3');
 return {id:'lfm3-text',plannerProtocol:'native-tool-calls' as const,modelIds:[...lfm3TextModels.map(model=>model.id),...customLfm3TextModels(configured).map(model=>model.id)],describe:(id:string)=>describeLfm3Text(configured,id,contextTokens,testContextTokens),create:()=>createLfm3TextBackend(()=>new Worker(new URL('./lfm3-text-worker.ts',import.meta.url),{type:'module'}),configured,contextTokens,testContextTokens)};
}
export function useBonsai(models:CustomLocalModel[]=[],ready=true,selectedModel=settings.defaults.textModel,lfm3ContextTokens=8192){
 const records=useRef(models);records.current=models;const selection=useRef(selectedModel);selection.current=selectedModel;const contextSelection=useRef(lfm3ContextTokens);contextSelection.current=lfm3ContextTokens;const manifest=withLocalModels(baseManifest,models);const registryKey=JSON.stringify(models),selectionKey=registryKey+'|'+selectedModel+'|'+lfm3ContextTokens,configured=useRef(''),qwenConfigured=useRef(''),statusTarget=useRef(''),webmlConfigured=useRef(''),lfmConfigured=useRef(''),lfm3Configured=useRef(''),observed=useRef(''),initialized=useRef<Promise<unknown>|null>(null);
 const cancelEpoch=useRef(0),cancelled=useRef(false),operationLock=useRef(false),residentLease=useRef<InferenceLease|null>(null),stopBarrier=useRef<Promise<void>|null>(null),testContextOverride=useRef<number|null>(null);const engine=useRef<any>(null),[busy,setBusy]=useState(false),[work,setWork]=useState<TextWork|null>(null),[progress,setProgress]=useState(''),[,setLoaded]=useState(''),[assets,setAssetsState]=useState<Record<string,any>>({});const assetsSnapshot=useRef(assets);const setAssets=(next:Record<string,any>)=>{assetsSnapshot.current=next;setAssetsState(next);};
  useEffect(()=>{const createBase=()=>new Engine(baseManifest,(error:string)=>{setProgress(error);setLoaded('');const lease=residentLease.current;residentLease.current=null;if(lease)void lease.release();},new Worker(new URL('./bonsai-worker.ts',import.meta.url),{type:'module'}));const webml=createBase();const lfmModels=records.current.filter(m=>m.engine==='wllama-lfm2'),createLfm=()=>createLfmTextBackend(()=>new Worker(new URL('./lfm-text-worker.ts',import.meta.url),{type:'module'}),records.current.filter(m=>m.engine==='wllama-lfm2'));const e=new TextEngineRouter(webml,undefined,[{id:'lfm-text',modelIds:[...lfmTextModels.map(m=>m.id),...lfmModels.map(m=>m.id)],describe:(id:string)=>describeLfmText(records.current.filter(m=>m.engine==='wllama-lfm2'),id),create:createLfm},createLfm3Registration(records.current,contextSelection.current),{id:'qwen3-text',modelIds:customQwen3Models(records.current).map(m=>m.id),describe:(id:string)=>describeQwen3Text(records.current,id),create:()=>createQwen3TextBackend(()=>new Worker(new URL('./qwen3-text-worker.ts',import.meta.url),{type:'module'}),records.current)}],createBase);lfmConfigured.current=JSON.stringify(lfmModels);qwenConfigured.current=JSON.stringify(records.current.filter(m=>m.engine==='wllama-qwen3'));lfm3Configured.current=JSON.stringify([records.current.filter(m=>m.engine==='wllama-lfm3'),contextSelection.current]);engine.current=e;const init:Promise<unknown>=e.init();initialized.current=init;init.catch((err:Error)=>{if(engine.current===e)setProgress(err.message);});return()=>{const disposal=e.abort(),previous=stopBarrier.current,barrier=Promise.all([previous,disposal]).then(()=>{});stopBarrier.current=barrier;void barrier.catch(()=>{});e.worker.terminate();if(engine.current===e)engine.current=null;const lease=residentLease.current;residentLease.current=null;if(lease)void barrier.then(()=>lease.release()).catch(()=>{});};},[]);
 async function unloadResident(check=()=>{}){const current=engine.current;if(current&&(current.loaded||residentLease.current)){await current.unload();check();setLoaded('');}if(!current?.loaded&&residentLease.current){const lease=residentLease.current;residentLease.current=null;await lease.release();}}
 async function syncRegistry(nextRecords=records.current,check=()=>{}){
  check();if(!ready||!engine.current)throw Error('Storage not ready');await initialized.current;check();
  const target=selection.current,key=JSON.stringify([nextRecords,contextSelection.current]);
  if(configured.current!==key){
   const nextLfm=nextRecords.filter(model=>model.engine==='wllama-lfm2'),lfmKey=JSON.stringify(nextLfm),lfmChanged=lfmConfigured.current!==lfmKey;
   const nextLfm3=nextRecords.filter(model=>model.engine==='wllama-lfm3'),lfm3Key=JSON.stringify([nextLfm3,contextSelection.current]),lfm3Changed=lfm3Configured.current!==lfm3Key;
   const nextQwen=nextRecords.filter(model=>model.engine==='wllama-qwen3'),qwenKey=JSON.stringify(nextQwen),qwenChanged=qwenConfigured.current!==qwenKey;
   const nextWebml=nextRecords.filter(model=>model.engine==='webml-qwen35'),webmlKey=JSON.stringify(nextWebml),webmlChanged=webmlConfigured.current!==webmlKey;
   const changedRegistrations=[...(lfmChanged?['lfm-text']:[]),...(lfm3Changed?['lfm3-text']:[]),...(qwenChanged?['qwen3-text']:[])];
   const selectionChanged=!!engine.current.loaded&&engine.current.loaded!==target;
   if(selectionChanged||engine.current.mustUnloadForRegistryUpdate(webmlChanged,changedRegistrations))await unloadResident(check);
   if(lfmChanged){engine.current.replaceRegistration('lfm-text',{id:'lfm-text',modelIds:[...lfmTextModels.map(model=>model.id),...nextLfm.map(model=>model.id)],describe:(id:string)=>describeLfmText(nextLfm,id),create:()=>createLfmTextBackend(()=>new Worker(new URL('./lfm-text-worker.ts',import.meta.url),{type:'module'}),nextLfm)});lfmConfigured.current=lfmKey;}
   if(lfm3Changed){engine.current.replaceRegistration('lfm3-text',createLfm3Registration(nextRecords,contextSelection.current));lfm3Configured.current=lfm3Key;}
   if(qwenChanged){engine.current.replaceRegistration('qwen3-text',{id:'qwen3-text',modelIds:customQwen3Models(nextRecords).map(model=>model.id),describe:(id:string)=>describeQwen3Text(nextRecords,id),create:()=>createQwen3TextBackend(()=>new Worker(new URL('./qwen3-text-worker.ts',import.meta.url),{type:'module'}),nextRecords)});qwenConfigured.current=qwenKey;}
   const next=withLocalModels(baseManifest,nextRecords);
   const assets=webmlChanged
    ?await engine.current.call('configure',{models:nextRecords,statusModel:target})
    :await engine.current.call('status',{model:target});
   check();setAssets(assets);engine.current.manifest=next;configured.current=key;statusTarget.current=target;webmlConfigured.current=webmlKey;setProgress('');return assets;
  }
  if(statusTarget.current!==target){if(engine.current.loaded&&engine.current.loaded!==target)await unloadResident(check);engine.current.releaseInactive(target);const assets=await refreshFileStatus(target,check);setProgress('');return assets;}
 }
 useEffect(()=>{if(!ready||operationLock.current||observed.current===selectionKey)return;observed.current=selectionKey;void operation(check=>syncRegistry(records.current,check)).catch(()=>{});},[ready,selectionKey,busy]);
 const events=(type:string,value:string)=>{if(type==='progress')setProgress(String(value));};
 async function operation<T>(work:(check:()=>void)=>Promise<T>){if(operationLock.current)throw Error('Model busy');const epoch=cancelEpoch.current,check=()=>{if(epoch!==cancelEpoch.current)throw Error('Stopped');};operationLock.current=true;setBusy(true);try{if(stopBarrier.current){await stopBarrier.current;check();}const result=await work(check);check();return result;}catch(e){if((e as {cleanupUnconfirmed?:boolean})?.cleanupUnconfirmed===true){const barrier=Promise.reject(e);void barrier.catch(()=>{});stopBarrier.current=barrier;}else if((e as {cleanupConfirmed?:boolean})?.cleanupConfirmed===true&&!engine.current?.loaded&&residentLease.current){try{if(stopBarrier.current)await stopBarrier.current;const lease=residentLease.current;if(lease){await lease.release();if(residentLease.current===lease)residentLease.current=null;setLoaded('');}}catch{/* Keep the lease when cleanup cannot be confirmed. */}}setProgress((e as Error).message);throw e;}finally{setWork(null);operationLock.current=false;setBusy(false);}}
 // A failed transfer can still commit whole ranges. Read file presence on
 // both paths, keeping the original failure if storage itself is unavailable.
 async function refreshFileStatus(model:string,check:()=>void){
  check();
  const assets=await engine.current.call('status',{model});
  check();setAssets(assets);statusTarget.current=model;
  return assets;
 }
 async function refreshAfterFailure(model:string,check:()=>void){
  try{await refreshFileStatus(model,check);}catch{check();}
 }
 async function prepare(model:string,allowNetwork:boolean,localFiles?:File[]){
  return operation(async check=>{
   await syncRegistry(records.current,check);check();
   if(!allowNetwork&&!localFiles)throw Error('Downloads are off');
   let result;
   try{
    const custom=records.current.some(m=>m.id===model);
    result=await engine.current.call('prepare',{model,allowNetwork,localFiles,
     ...(custom?{modelFile:localFiles?.find(f=>f.name.toLowerCase().endsWith('.gguf'))}:{}),
    },events);
   }catch(error){
    if((error as {cleanupUnconfirmed?:boolean})?.cleanupUnconfirmed!==true&&selection.current===model){
     await refreshAfterFailure(model,check);
    }
    throw error;
   }
   await refreshFileStatus(model,check);setProgress('Verified');
   return result;
  });
 }
 async function verify(model:string){return operation(async check=>{await syncRegistry(records.current,check);check();await engine.current.call('verify',{model},events);await refreshFileStatus(model,check);setProgress('Verified');});}
 async function discardIncomplete(model:string){return operation(async check=>{await syncRegistry(records.current,check);check();const result=await engine.current.call('discard-incomplete',{model});await refreshFileStatus(model,check);setProgress('');return result as {discardedBytes:number;discardedAssets:number};});}
 async function refreshStatus(){return operation(async check=>{const synced=await syncRegistry(records.current,check);check();const assets=synced??await refreshFileStatus(selection.current,check);check();setProgress('');return assets;});}
 async function importCustom(record:CustomLocalModel,files:File[]){return operation(async check=>{const models=[...records.current.filter(m=>m.id!==record.id),record];await syncRegistry(models,check);check();await engine.current.call('prepare',{model:record.id,allowNetwork:false,modelFile:files.find(f=>f.name.toLowerCase().endsWith('.gguf')),localFiles:files},events);await refreshFileStatus(record.id,check);setProgress('Verified');});}
 function restoreTestContext(){if(testContextOverride.current===null||!engine.current||engine.current.loaded)return;engine.current.replaceRegistration('lfm3-text',createLfm3Registration(records.current,contextSelection.current));testContextOverride.current=null;}
 async function load(model:string,options?:{testContextTokens?:number}){return operation(async check=>{
  if(!textExecutionRoute(model,records.current))throw Error('Selected text engine route unavailable');
  if(options?.testContextTokens!==undefined&&(![2048,4096,8192].includes(options.testContextTokens)||textExecutionRoute(model,records.current)?.engine!=='wllama-lfm3'))throw Error('Temporary test context must be 2K, 4K or 8K for LFM3');
  if(!engine.current)throw Error('Storage not ready');if(engine.current.needsRecovery&&await engine.current.recover()){initialized.current=Promise.resolve();configured.current='';statusTarget.current='';webmlConfigured.current='';}check();
  await syncRegistry(records.current,check);check();if(options?.testContextTokens!==undefined){if(engine.current.loaded)throw Error('Unload the current model before using a test context');engine.current.replaceRegistration('lfm3-text',createLfm3Registration(records.current,contextSelection.current,options.testContextTokens));testContextOverride.current=options.testContextTokens;}setLoaded('');
  let acquired:InferenceLease|null=null;
  try{if(!residentLease.current)acquired=await inferenceLeaseManager.acquire('Text');check();const result=await engine.current.load(model,events);if(acquired){residentLease.current=acquired;acquired=null;}check();setLoaded(model);setProgress(result?.executionBackend==='cpu-wasm'?'Loaded · CPU WASM':'Loaded');return result?.timings??result;}
  catch(error){if(acquired&&(error as {cleanupUnconfirmed?:boolean})?.cleanupUnconfirmed===true){residentLease.current=acquired;acquired=null;const barrier=Promise.reject(error);void barrier.catch(()=>{});stopBarrier.current=barrier;throw error;}if(acquired){try{if(stopBarrier.current)await stopBarrier.current;}catch{residentLease.current=acquired;acquired=null;throw error;}await acquired.release();acquired=null;}if(!engine.current?.loaded&&residentLease.current){const lease=residentLease.current;residentLease.current=null;await lease.release();}if(!engine.current?.loaded)restoreTestContext();await refreshAfterFailure(model,check);throw error;}
 });}
 async function unload(){return operation(async check=>{await initialized.current;check();await unloadResident(check);restoreTestContext();setProgress('Unloaded');});}
 async function generate(messages:unknown[],maxTokens=256,format?:EngineGenerationFormat,onPreview?:(text:string)=>void,onGenerationProgress?:(progress:RuntimeGenerationProgress)=>void){return operation(async check=>{await syncRegistry(records.current,check);check();if(!engine.current?.loaded)throw Error('Model not loaded');cancelled.current=false;const epoch=cancelEpoch.current,startedAt=Date.now();setProgress('Generating…');setWork({kind:'generate',startedAt,updatedAt:startedAt,phase:'Processing prompt'});const result=await engine.current.generate(messages,(type:string,value:any)=>{if(epoch!==cancelEpoch.current)return;events(type,value);if(type==='progress')setWork(current=>current?{...current,phase:String(value),updatedAt:Date.now()}:null);if(type==="answer-preview"&&typeof value==="string")onPreview?.(value);},maxTokens,format,onGenerationProgress);check();if(cancelled.current)throw Error('Stopped');setProgress('');return result;});}
 async function count(messages:unknown[],format?:EngineGenerationFormat){return operation(async check=>{await syncRegistry(records.current,check);check();if(!engine.current?.loaded)throw Error('Model not loaded');const epoch=cancelEpoch.current,startedAt=Date.now();setProgress('Counting tokens');setWork({kind:'count',startedAt,updatedAt:startedAt,phase:'Counting tokens'});const result=await engine.current.call('count',{messages,...(format?{format}:{})},(type:string,value:string)=>{if(epoch===cancelEpoch.current)events(type,value);});check();setProgress('');return result;});}
 function stop(){cancelEpoch.current++;cancelled.current=true;const current=engine.current,lease=residentLease.current;const previous=stopBarrier.current;const disposal=current?.abort();const barrier=Promise.all([previous,disposal]).then(async()=>{if(current===engine.current&&!current?.loaded&&lease&&residentLease.current===lease){await lease.release();if(residentLease.current===lease)residentLease.current=null;setLoaded('');}if(current===engine.current&&!current?.loaded)restoreTestContext();});stopBarrier.current=barrier;void barrier.then(()=>{if(stopBarrier.current===barrier)stopBarrier.current=null;},()=>{});setProgress('Stopping…');}

 const port=useRef<TextRuntime>(null!);port.current={get manifest(){return engine.current?.manifest??combinedTextManifest(manifest,'',models);},get plannerProtocol(){return engine.current?.plannerProtocol??'json';},get loaded(){return engine.current?.loaded??'';},get assets(){return assetsSnapshot.current;},refreshStatus,load,generate,stop,count};
 const inference=useRef<TextRuntime|null>(null);if(!inference.current)inference.current=createTextInference(()=>port.current);
 // The selected registration owns routing even before its runtime has loaded.
 const protocolForModel:NonNullable<TextRuntime['protocolForModel']>=id=>engine.current?.protocolForModel(id)??'json';
 return {protocolForModel,get manifest(){return engine.current?.manifest??combinedTextManifest(manifest,'',models);},busy,work,progress:runtimeStatus(progress),clearProgress:()=>setProgress(''),get loaded():string{return engine.current?.loaded??'';},get loadedStatus():string|undefined{const id=engine.current?.loaded;if(!id)return;const route=textExecutionRoute(id,records.current),actual=engine.current?.executionBackend;if(actual==='webgpu')return 'Loaded · GPU active';if(actual==='cpu-wasm'||route?.backend==='cpu-wasm')return 'Loaded · CPU/WASM';if(route?.backend==='webgpu')return 'Loaded · GPU unconfirmed';return 'Loaded · execution unconfirmed';},get assets(){return assetsSnapshot.current;},prepare,verify,discardIncomplete,refreshStatus,importCustom,unload,pin:inference.current.pin,load:inference.current.load,generate:inference.current.generate,stop:inference.current.stop,count:inference.current.count};
}
