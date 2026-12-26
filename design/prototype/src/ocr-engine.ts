import bridgeURL from '../.ocr-runtime/bridge.bin?url&no-inline';
import workerURL from '../.ocr-runtime/worker.bin?url';
import basicURL from '../.ocr-runtime/lstm.bin?url';
import simdURL from '../.ocr-runtime/simd-lstm.bin?url';
import relaxedURL from '../.ocr-runtime/relaxedsimd-lstm.bin?url';
import {simd,relaxedSimd} from 'wasm-feature-detect';
import {ocrManifest,ocrModelPins,readOcrData,verifyOcrBytes,type OcrLanguage} from './ocr-assets.ts';
import {makeOcrText,ocrRegions} from './ocr-text.ts';
import {rasterizeImage} from './ocr-raster.ts';
import type {OriginalAsset} from './original-assets.ts';
import {inferenceLeaseManager} from './inference-lease';
const runtimeURLs:{[id:string]:string}={worker:workerURL,lstm:basicURL,'simd-lstm':simdURL,'relaxedsimd-lstm':relaxedURL};
async function runtimeBlob(id:string,signal:AbortSignal){const file=ocrManifest.runtime.files.find(f=>f.id===id)!;const url=new URL(runtimeURLs[id],location.href);if(url.origin!==location.origin)throw Error('OCR runtime not local');const response=await fetch(url.href,{signal,credentials:'same-origin'});if(!response.ok)throw Error('OCR runtime unavailable · update app');const bytes=verifyOcrBytes(file,new Uint8Array(await response.arrayBuffer()));signal.throwIfAborted();return URL.createObjectURL(new Blob([bytes.slice().buffer],{type:'text/javascript'}));}
export async function extractImageText(asset:OriginalAsset,language:OcrLanguage,signal:AbortSignal,progress:(s:string)=>void){
 signal.throwIfAborted();progress('Reading image');const raster=await rasterizeImage(asset,signal),result=await recognizeRaster(raster.bytes,raster.image.processedWidth,raster.image.processedHeight,language,signal,progress);
 return makeOcrText(asset,language,raster.image,result.text,result.regions);
}
export async function createOcrSession(language:OcrLanguage,signal:AbortSignal,progress:(s:string)=>void){
 signal.throwIfAborted();
 const lease=await inferenceLeaseManager.acquire('OCR');
 const urls:string[]=[];
 let worker:Worker|undefined,timer:ReturnType<typeof setTimeout>|undefined,abort:()=>void=()=>{},closed=false,recognizing=false,currentProgress=progress;
 let sequence=0,pending:{resolve:(v:any)=>void;reject:(e:Error)=>void;jobId?:string}|undefined,terminalError:Error|undefined;
 const clearTimer=()=>{if(timer!==undefined){clearTimeout(timer);timer=undefined;}};
 const armTimer=()=>{clearTimer();timer=setTimeout(()=>fail('Image reading timed out'),120000);};
 const fail=(message:string)=>{
  if(terminalError)return;
  terminalError=Error(message);
  clearTimer();
  const p=pending;
  pending=undefined;
  worker?.terminate();
  worker=undefined;
  p?.reject(terminalError);
 };
 const close=async()=>{
  if(closed)return;
  closed=true;
  signal.removeEventListener('abort',abort);
  fail('OCR session closed');
  urls.splice(0).forEach(url=>URL.revokeObjectURL(url));
  await lease.release();
 };
 try{
  signal.throwIfAborted();
  const langs=await readOcrData(language);signal.throwIfAborted();
  const core=await relaxedSimd()?'relaxedsimd-lstm':await simd()?'simd-lstm':'lstm';
  const runtime=await runtimeBlob('worker',signal);urls.push(runtime);
  const coreBlob=await runtimeBlob(core,signal);urls.push(coreBlob);
  const coreURL=coreBlob+'#core.js';signal.throwIfAborted();
  const bridge=new URL(bridgeURL,location.href);if(bridge.origin!==location.origin)throw Error('OCR bridge not local');
  const bridgeResponse=await fetch(bridge.href,{signal,credentials:'same-origin'});if(!bridgeResponse.ok)throw Error('OCR runtime unavailable · update app');
  const bridgeBytes=await bridgeResponse.arrayBuffer();signal.throwIfAborted();
  const bridgeBlob=URL.createObjectURL(new Blob([bridgeBytes],{type:'text/javascript'}));urls.push(bridgeBlob);
  worker=new Worker(bridgeBlob);
  abort=()=>fail('Stopped');signal.addEventListener('abort',abort,{once:true});
  armTimer();
  worker.onerror=worker.onmessageerror=()=>fail('OCR runtime failed');
  worker.onmessage=({data})=>{
   if(!data||typeof data!=='object'){fail('OCR runtime failed');return;}
   if(data.bootstrap==='ready'&&pending&&!pending.jobId){const p=pending;pending=undefined;p.resolve(null);return;}
   if(!pending||!pending.jobId||pending.jobId!==data.jobId)return;
   if(data.status==='progress'){const info=data.data&&typeof data.data==='object'?data.data:null;try{currentProgress(info?.status==='recognizing text'&&Number.isFinite(info.progress)?'Reading · '+Math.round(info.progress*100)+'%':'Preparing reader');}catch(e){fail(e instanceof Error?e.message:'OCR runtime failed');}return;}
   const p=pending;pending=undefined;
   if(data.status==='resolve')p.resolve(data.data);else p.reject(Error(String(data.data)));
  };
  await new Promise<void>((resolve,reject)=>{if(terminalError){reject(terminalError);return;}pending={resolve,reject};try{worker!.postMessage({type:'bootstrap',workerURL:runtime,coreURL});}catch(e){fail(e instanceof Error?e.message:'OCR runtime failed');}});
  const call=(action:string,payload:any,activeSignal:AbortSignal=signal)=>new Promise<any>((resolve,reject)=>{activeSignal.throwIfAborted();if(terminalError){reject(terminalError);return;}if(closed||!worker){reject(Error('OCR session closed'));return;}const jobId=String(++sequence);pending={resolve,reject,jobId};try{worker.postMessage({workerId:'local-ocr',jobId,action,payload});}catch(e){fail(e instanceof Error?e.message:'OCR runtime failed');}});
  await call('load',{options:{corePath:coreURL,lstmOnly:true,logging:false}});
  await call('loadLanguage',{langs,options:{cacheMethod:'none',gzip:true}});
  await call('initialize',{langs:language,oem:1,config:{}});
  await call('setParameters',{params:{tessedit_pageseg_mode:'3'}});
  if(terminalError)throw terminalError;
  clearTimer();
  return {
   async recognize(bytes:Uint8Array,width:number,height:number,pageSignal:AbortSignal,pageProgress:(s:string)=>void){
    pageSignal.throwIfAborted();if(![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=4096)||width*height>8000000)throw Error('OCR raster too large');
    if(closed)throw Error('OCR session closed');
    if(terminalError)throw terminalError;
    // One worker owns one pending job and deadline until its continuation finishes.
    if(recognizing)throw Error('OCR session busy');
    recognizing=true;
    currentProgress=pageProgress;
    const onPageAbort=()=>fail('Stopped');
    if(pageSignal!==signal)pageSignal.addEventListener('abort',onPageAbort,{once:true});
    armTimer();
    try{
     const result=await call('recognize',{image:bytes,options:{},output:{text:true,blocks:true}},pageSignal);
     if(terminalError)throw terminalError;
     pageSignal.throwIfAborted();
     if(!result||typeof result!=='object'||typeof result.text!=='string'||result.text.length>100000||result.text.includes('\0')||/[\uD800-\uDFFF]/u.test(result.text)||!(Array.isArray(result.blocks)||result.blocks===null&&!result.text.trim()))throw Error('Invalid OCR result');
     return {text:result.text,regions:ocrRegions(result.text,result.blocks??[],width,height),ocr:{processor:ocrManifest.processor,language,modelFiles:ocrModelPins(language),width,height}};
    }finally{
     recognizing=false;
     currentProgress=progress;
     clearTimer();
     if(pageSignal!==signal)pageSignal.removeEventListener('abort',onPageAbort);
    }
   },
   close,
  };
 }catch(error){
  await close();
  throw error;
 }
}
// Raster recognition has no synthetic source identity. PDF callers retain the PDF/page.
export async function recognizeRaster(bytes:Uint8Array,width:number,height:number,language:OcrLanguage,signal:AbortSignal,progress:(s:string)=>void){
 signal.throwIfAborted();if(![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=4096)||width*height>8000000)throw Error('OCR raster too large');
 const session=await createOcrSession(language,signal,progress);
 try{return await session.recognize(bytes,width,height,signal,progress);}
 finally{await session.close();}
}
