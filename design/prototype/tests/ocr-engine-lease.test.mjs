import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const sourceUrl=new URL('../src/ocr-engine.ts',import.meta.url);

test('recognizeRaster rejects immediately and releases inference lease when worker fails between calls',async()=>{
 const raw=await readFile(sourceUrl,'utf8');
 const source=stripTypeScriptTypes(
  raw
   .replace(/^import .*;\s*$/gm,'')
   .replace(/export async function /g,'async function ')
 );
 let activeLeases=0,terminated=0,revoked=0;
 const inferenceLeaseManager={
  async acquire(){
   activeLeases++;
   return {async release(){activeLeases--;}};
  }
 };
 class FakeWorker{
  onerror=null;onmessage=null;
  postMessage(msg){
   if(msg.type==='bootstrap'){
    queueMicrotask(()=>this.onmessage?.({data:{bootstrap:'ready'}}));
    return;
   }
   if(msg.action==='load'){
    queueMicrotask(()=>{
     this.onmessage?.({data:{jobId:msg.jobId,status:'resolve',data:null}});
     this.onerror?.();
    });
    return;
   }
  }
  terminate(){terminated++;}
 }
 const savedLocation=globalThis.location,savedFetch=globalThis.fetch,savedWorker=globalThis.Worker,savedCreate=URL.createObjectURL,savedRevoke=URL.revokeObjectURL;
 Object.defineProperty(globalThis,'location',{value:{href:'http://localhost/',origin:'http://localhost'},configurable:true});
 Object.defineProperty(globalThis,'fetch',{value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}),configurable:true});
 Object.defineProperty(globalThis,'Worker',{value:FakeWorker,configurable:true});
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
   ()=>[],async()=>new Uint8Array(),(_f,b)=>b,()=>{},()=>[],()=>{},
   inferenceLeaseManager
  );
  await assert.rejects(
   recognizeRaster(new Uint8Array(4),2,2,'eng',new AbortController().signal,()=>{}),
   /OCR runtime failed/
  );
  assert.equal(activeLeases,0,'inference lease must be released');
  assert.ok(terminated>=1);
  assert.equal(revoked,3);
 }finally{
  if(savedLocation===undefined)delete globalThis.location;else Object.defineProperty(globalThis,'location',{value:savedLocation,configurable:true});
  if(savedFetch===undefined)delete globalThis.fetch;else Object.defineProperty(globalThis,'fetch',{value:savedFetch,configurable:true});
  if(savedWorker===undefined)delete globalThis.Worker;else Object.defineProperty(globalThis,'Worker',{value:savedWorker,configurable:true});
  URL.createObjectURL=savedCreate;
  URL.revokeObjectURL=savedRevoke;
 }
});
