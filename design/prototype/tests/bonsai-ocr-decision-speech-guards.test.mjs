import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

test('useBonsai syncRegistry forwards model id to describeQwen3Text on qwen3 registration update',async()=>{
 const src=await readFile(new URL('../src/useBonsai.ts',import.meta.url),'utf8');
 assert.ok(
  src.includes("describe:(id:string)=>describeQwen3Text(nextRecords,id)"),
  'syncRegistry qwenChanged branch must forward id to describeQwen3Text'
 );
});

test('ocr-engine rejects immediately and releases lease on onmessageerror, null payload, and postMessage throw',async()=>{
 const raw=await readFile(new URL('../src/ocr-engine.ts',import.meta.url),'utf8');
 const source=stripTypeScriptTypes(
  raw.replace(/^import .*;\s*$/gm,'').replace(/export async function /g,'async function ')
 );
 const runCase=async(WorkerClass,expectedPattern)=>{
  let activeLeases=0,terminated=0;
  const inferenceLeaseManager={async acquire(){activeLeases++;return {async release(){activeLeases--;}};}};
  const savedLocation=globalThis.location,savedFetch=globalThis.fetch,savedWorker=globalThis.Worker,savedCreate=URL.createObjectURL,savedRevoke=URL.revokeObjectURL;
  Object.defineProperty(globalThis,'location',{value:{href:'http://localhost/',origin:'http://localhost'},configurable:true});
  Object.defineProperty(globalThis,'fetch',{value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}),configurable:true});
  Object.defineProperty(globalThis,'Worker',{value:class extends WorkerClass{terminate(){terminated++;}},configurable:true});
  URL.createObjectURL=()=>'blob:http://localhost/ocr';
  URL.revokeObjectURL=()=>{};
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
    expectedPattern
   );
   assert.equal(activeLeases,0,'lease must be released');
   assert.ok(terminated>=1,'worker must be terminated');
  }finally{
   if(savedLocation===undefined)delete globalThis.location;else Object.defineProperty(globalThis,'location',{value:savedLocation,configurable:true});
   if(savedFetch===undefined)delete globalThis.fetch;else Object.defineProperty(globalThis,'fetch',{value:savedFetch,configurable:true});
   if(savedWorker===undefined)delete globalThis.Worker;else Object.defineProperty(globalThis,'Worker',{value:savedWorker,configurable:true});
   URL.createObjectURL=savedCreate;
   URL.revokeObjectURL=savedRevoke;
  }
 };

 await runCase(class{
  postMessage(){queueMicrotask(()=>this.onmessageerror?.());}
 },/OCR runtime failed/);

 await runCase(class{
  postMessage(){queueMicrotask(()=>this.onmessage?.({data:null}));}
 },/OCR runtime failed/);

 await runCase(class{
  postMessage(){throw Error('post failed');}
 },/post failed/);
});

test('useDecision stale unload does not release newer model residentLease and graceful stop keeps lease while worker active',async()=>{
 const raw=await readFile(new URL('../src/useDecision.ts',import.meta.url),'utf8');
 const source=stripTypeScriptTypes(
  raw.replace(/^import .*;\s*$/gm,'').replace('import.meta.url',"'http://localhost/'").replace('export function useDecision','function useDecision')
 );
 const states=[],refs=[],cleanups=[];let cursor=0;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((v,i)=>Object.is(v,previous.deps[i])))return;previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};if(cleanup)cleanups.push(cleanup);};
 let activeLeases=0,unloadGate=null;
 const inferenceLeaseManager={
  async acquire(){activeLeases++;let released=false;return {async release(){if(!released){released=true;activeLeases--;}}};}
 };
 class DecisionClient{
  working=false;loaded=false;active=false;
  async call(method){
   if(method==='status')return {prepared:true,loaded:false};
   if(method==='load'){this.active=true;this.loaded=true;return {prepared:true,loaded:true,device:'cpu'};}
   if(method==='unload'){unloadGate=deferred();return unloadGate.promise;}
   return {loaded:false};
  }
  dispose(){this.active=false;this.loaded=false;}
  stop(){/* simulate graceful abort keeping active=true */}
 }
 const create=new Function(
  'useEffect','useRef','useState','Worker','DecisionClient','inferenceLeaseManager',
  'decisionManifest','decisionModelDescriptor','pinDecisionIdentity',
  source+';return useDecision;'
 );
 const hook=create(
  useEffect,useRef,useState,function(){},DecisionClient,inferenceLeaseManager,
  {id:'d1',conversion:{revision:'r1'},inputLimit:512},
  m=>({id:typeof m==='string'?m:m.id,revision:'r1',inputLimit:512}),
  v=>v
 );
 const render=(model,custom=[])=>{cursor=0;return hook(model,custom);};

 const apiA=render('d1');
 await apiA.load();
 assert.equal(activeLeases,1);

 // Graceful stop while worker remains active must not prematurely release residentLease
 apiA.stop();
 await Promise.resolve();
 assert.equal(activeLeases,1,'graceful stop while worker is active must retain residentLease');

 // Start unload on model A, switch to model B and load it before A's unload resolves
 const pendingUnload=apiA.unload();
 await Promise.resolve();
 const customB=[{id:'d2',revision:'r2'}];
 const apiB=render('d2',customB);
 await apiB.load();
 assert.equal(activeLeases,1,'model B owns active residentLease');

 unloadGate.resolve({loaded:false});
 await pendingUnload;
 assert.equal(activeLeases,1,'stale unload from model A must not release model B residentLease');
});

test('useSpeech routes prepare/transcribe via callAfterStatus, guards stale transcribe, and stops on empty model',async()=>{
 const raw=await readFile(new URL('../src/useSpeech.ts',import.meta.url),'utf8');
 const source=stripTypeScriptTypes(
  raw.replace(/^import .*;\s*$/gm,'').replaceAll('import.meta.url',"'http://localhost/'").replace('export function useSpeech','function useSpeech')
 );
 const states=[],refs=[];let cursor=0;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((v,i)=>Object.is(v,previous.deps[i])))return;previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};};
 const calls=[];let stopCount=0;
 class SpeechClient{
  async statusWhenIdle(){return false;}
  async call(cmd){calls.push(['call',cmd]);return true;}
  async callAfterStatus(cmd){calls.push(['callAfterStatus',cmd]);return {text:'ok'};}
  stop(){stopCount++;}
 }
 const create=new Function('useEffect','useRef','useState','Worker','SpeechClient','inferenceLeaseManager',source+';return useSpeech;');
 const hook=create(useEffect,useRef,useState,function(){},SpeechClient,{acquire:async()=>({release:async()=>{}})});
 const render=(model,custom=[])=>{cursor=0;return hook(model,custom);};

 const api1=render('whisper-tiny');
 await api1.prepare(false);
 await api1.transcribe(new Float32Array(4),'en');
 assert.deepEqual(calls,[['callAfterStatus','prepare'],['callAfterStatus','transcribe']]);

 // Switching to empty model stops client and invalidates stale transcribe closure
 const stopsBefore=stopCount;
 render('');
 assert.ok(stopCount>stopsBefore,'clearing model must stop client');
 await assert.rejects(()=>api1.transcribe(new Float32Array(4),'en'),/Speech selection changed/);
});
