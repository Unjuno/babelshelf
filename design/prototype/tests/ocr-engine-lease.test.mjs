import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {setImmediate as nextTask} from 'node:timers/promises';

// Exercise the production session, with the Vite assets, browser and monotonic
// timer supplied as local parameters. No global browser or timer replacements.
const raw=await readFile(new URL('../src/ocr-engine.ts',import.meta.url),'utf8');
const source=stripTypeScriptTypes(raw.replace(/^import .*;\s*$/gm,'').replace(/export async function /g,'async function '));
const create=new Function(
 'bridgeURL','workerURL','basicURL','simdURL','relaxedURL','simd','relaxedSimd',
 'ocrManifest','ocrModelPins','readOcrData','verifyOcrBytes','makeOcrText','ocrRegions','rasterizeImage','inferenceLeaseManager',
 'Worker','URL','location','fetch','setTimeout','clearTimeout',
 source+';return {createOcrSession,recognizeRaster};'
);

function harness(intercept=()=>false){
 const stats={acquired:0,released:0,workers:0,created:0,terminated:0,actions:[]};
 const urls=new Set(),timers=new Set();
 const arm=(callback,ms)=>{assert.equal(ms,120000);timers.add(callback);return callback;};
 function timeout(){
  assert.equal(timers.size,1);
  const [expire]=timers;
  timers.delete(expire);
  expire();
 }
 class LocalURL extends URL{
  static createObjectURL(){
   const url='blob:http://localhost/'+urls.size;
   urls.add(url);
   stats.created++;
   return url;
  }
  static revokeObjectURL(url){assert.ok(urls.delete(url));}
 }
 class LocalWorker{
  constructor(){stats.workers++;}
  postMessage(msg){
   if(msg.action)stats.actions.push(msg.action);
   const reply=()=>{
    const data=msg.action==='recognize'?{text:'Page text',blocks:[]}:null;
    this.onmessage({data:msg.type==='bootstrap'?{bootstrap:'ready'}:{jobId:msg.jobId,status:'resolve',data}});
   };
   if(!intercept(msg,this,reply,timeout))queueMicrotask(reply);
  }
  terminate(){stats.terminated++;}
 }
 const lease={async acquire(){stats.acquired++;return {async release(){stats.released++;}};}};
 const {createOcrSession,recognizeRaster}=create(
  '/bridge.bin','/worker.bin','/lstm.bin','/simd.bin','/relaxed.bin',async()=>false,async()=>false,
  {processor:'tesseract',runtime:{files:[{id:'worker'},{id:'lstm'}]}},
  ()=>[],async()=>new Uint8Array(),(_f,b)=>b,()=>{},()=>[],()=>{},lease,
  LocalWorker,LocalURL,{href:'http://localhost/',origin:'http://localhost'},
  async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}),arm,timer=>timers.delete(timer)
 );
 const controller=new AbortController(),progress=()=>{};
 return {
  stats,controller,timeout,
  open:()=>createOcrSession('eng',controller.signal,progress),
  raster:()=>recognizeRaster(new Uint8Array(4),2,2,'eng',controller.signal,progress),
  page:(session,signal=controller.signal)=>session.recognize(new Uint8Array(4),2,2,signal,progress),
  assertReleased(){
   assert.equal(stats.acquired,1);
   assert.equal(stats.released,1);
   assert.equal(stats.workers,1);
   assert.equal(stats.terminated,1);
   assert.equal(stats.created,3);
   assert.equal(urls.size,0);
   assert.equal(timers.size,0);
  }
 };
}

function rejectsPromptly(promise,pattern){
 return assert.rejects(Promise.race([promise,nextTask('still pending')]),pattern);
}

for(const [reason,send,error] of [
 ['message error',(_,worker)=>queueMicrotask(()=>worker.onmessageerror()),/OCR runtime failed/],
 ['null data',(_,worker)=>queueMicrotask(()=>worker.onmessage({data:null})),/OCR runtime failed/],
 ['posting error',()=>{throw Error('post failed');},/post failed/]
])test('OCR bootstrap releases its lease on '+reason,async()=>{
 const h=harness((...args)=>{send(...args);return true;});
 await rejectsPromptly(h.raster(),error);
 h.assertReleased();
});

for(const mode of ['worker error','operation timeout'])test('OCR rejects a gap between load calls on '+mode,async()=>{
 const h=harness((msg,worker,reply,timeout)=>{
  if(msg.action!=='load')return false;
  queueMicrotask(()=>{
   reply();
   if(mode==='worker error')worker.onerror();
   else timeout();
  });
  return true;
 });
 await rejectsPromptly(h.raster(),mode==='worker error'?/OCR runtime failed/:/Image reading timed out/);
 assert.deepEqual(h.stats.actions,['load']);
 h.assertReleased();
});

test('OCR retains one worker and one lease across pages and cleans up once on close',async()=>{
 const h=harness();
 const session=await h.open();
 assert.equal((await h.page(session)).text,'Page text');
 assert.equal((await h.page(session)).text,'Page text');
 assert.deepEqual(h.stats.actions,['load','loadLanguage','initialize','setParameters','recognize','recognize']);
 await session.close();
 await session.close();
 h.assertReleased();
});

test('a second page cannot replace the active OCR job or cancel its deadline',async()=>{
 const h=harness(msg=>msg.action==='recognize');
 const session=await h.open();
 const first=h.page(session);
 await rejectsPromptly(h.page(session),/OCR session busy/);
 assert.equal(h.stats.actions.filter(action=>action==='recognize').length,1);
 h.timeout();
 await rejectsPromptly(first,/Image reading timed out/);
 await session.close();
 h.assertReleased();
});

test('closing a session rejects a pending OCR page before releasing its resources',async()=>{
 const h=harness(msg=>msg.action==='recognize');
 const session=await h.open();
 const stopped=rejectsPromptly(h.page(session),/OCR session closed/);
 await session.close();
 await stopped;
 h.assertReleased();
});

test('a session abort between the final page message and its continuation takes precedence',async()=>{
 const h=harness((msg,_worker,reply)=>{
  if(msg.action!=='recognize')return false;
  queueMicrotask(()=>{reply();h.controller.abort();});
  return true;
 });
 const session=await h.open();
 await rejectsPromptly(h.page(session,new AbortController().signal),/Stopped/);
 await session.close();
 h.assertReleased();
});

test('initialization cannot publish an OCR session after its deadline expired',async()=>{
 const h=harness((msg,_worker,reply,timeout)=>{
  if(msg.action!=='setParameters')return false;
  queueMicrotask(()=>{reply();timeout();});
  return true;
 });
 await rejectsPromptly(h.open(),/Image reading timed out/);
 h.assertReleased();
});
