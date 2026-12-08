import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const sourceUrl=new URL('../src/ocr-engine.ts',import.meta.url);

for(const failureMode of ['worker-error','operation-timeout'])test(`recognizeRaster rejects and releases its lease when ${failureMode} fires between calls`,async()=>{
 const raw=await readFile(sourceUrl,'utf8');
 const source=stripTypeScriptTypes(raw.replace(/^import .*;\s*$/gm,'').replace(/export async function /g,'async function '));
 let activeLeases=0,terminated=0,revoked=0,timerCallback;
 const inferenceLeaseManager={async acquire(){activeLeases++;return {async release(){activeLeases--;}};}};
 class FakeWorker{
  onerror=null;onmessage=null;
  postMessage(message){
   if(message.type==='bootstrap'){
    queueMicrotask(()=>this.onmessage?.({data:{bootstrap:'ready'}}));
    return;
   }
   if(message.action==='load')queueMicrotask(()=>{
    this.onmessage?.({data:{jobId:message.jobId,status:'resolve',data:null}});
    if(failureMode==='worker-error')this.onerror?.();else timerCallback?.();
   });
  }
  terminate(){terminated++;}
 }
 const saved={
  location:globalThis.location,fetch:globalThis.fetch,Worker:globalThis.Worker,
  setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout,
  createObjectURL:URL.createObjectURL,revokeObjectURL:URL.revokeObjectURL
 };
 Object.defineProperty(globalThis,'location',{value:{href:'http://localhost/',origin:'http://localhost'},configurable:true});
 Object.defineProperty(globalThis,'fetch',{value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}),configurable:true});
 Object.defineProperty(globalThis,'Worker',{value:FakeWorker,configurable:true});
 globalThis.setTimeout=(callback)=>{timerCallback=callback;return 1;};
 globalThis.clearTimeout=()=>{};
 URL.createObjectURL=()=>'blob:http://localhost/ocr';
 URL.revokeObjectURL=()=>{revoked++;};
 try{
  const create=new Function(
   'bridgeURL','workerURL','basicURL','simdURL','relaxedURL','simd','relaxedSimd',
   'ocrManifest','ocrModelPins','readOcrData','verifyOcrBytes','makeOcrText','ocrRegions','rasterizeImage','inferenceLeaseManager',
   source+';return recognizeRaster;'
  );
  const recognizeRaster=create(
   '/bridge.bin','/worker.bin','/lstm.bin','/simd.bin','/relaxed.bin',
   async()=>false,async()=>false,
   {processor:'tesseract',runtime:{files:[{id:'worker'},{id:'lstm'}]}},
   ()=>[],async()=>new Uint8Array(),(_file,bytes)=>bytes,()=>{},()=>[],()=>{},inferenceLeaseManager
  );
  await assert.rejects(
   recognizeRaster(new Uint8Array(4),2,2,'eng',new AbortController().signal,()=>{}),
   failureMode==='worker-error'?/OCR runtime failed/:/Image reading timed out/
  );
  assert.equal(typeof timerCallback,'function','the operation timer was installed');
  assert.equal(activeLeases,0,'the inference lease is released after a gap failure');
  assert.ok(terminated>=1,'the failed worker is retired');
  assert.equal(revoked,3,'all operation object URLs are revoked');
 }finally{
  if(saved.location===undefined)delete globalThis.location;else Object.defineProperty(globalThis,'location',{value:saved.location,configurable:true});
  if(saved.fetch===undefined)delete globalThis.fetch;else Object.defineProperty(globalThis,'fetch',{value:saved.fetch,configurable:true});
  if(saved.Worker===undefined)delete globalThis.Worker;else Object.defineProperty(globalThis,'Worker',{value:saved.Worker,configurable:true});
  globalThis.setTimeout=saved.setTimeout;globalThis.clearTimeout=saved.clearTimeout;
  URL.createObjectURL=saved.createObjectURL;URL.revokeObjectURL=saved.revokeObjectURL;
 }
});
