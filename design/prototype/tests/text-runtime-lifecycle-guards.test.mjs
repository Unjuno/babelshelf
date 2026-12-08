import test from 'node:test';
import assert from 'node:assert/strict';
import {TextEngineRouter} from '../src/text-engine-router.ts';
import {createLfmTextRuntime} from '../src/lfm-text-runtime.ts';
import {preparePinnedInWorker} from '../src/lfm3-text-backend.ts';

test('TextEngineRouter rejects stale load and count when unload intervenes, and coalesces concurrent recover()',async()=>{
 let resolveLoadA=null,resolveInit=null,initCalls=0;
 const manifest={models:[{id:'m1',revision:'r1',file:{name:'m1.gguf',bytes:4}}],runtime:{revision:'rt1'},contextTokens:4096};
 const makeBase=(failed=false)=>({
  manifest,
  failed,
  loaded:'',
  worker:{terminate(){}},
  async init(){initCalls++;return new Promise(r=>{resolveInit=r;});},
  async call(cmd){if(cmd==='count')return new Promise(r=>{resolveLoadA=r;});return {};},
  async load(id){return new Promise(r=>{resolveLoadA=()=>{this.loaded=id;r({model:id,executionBackend:'cpu-wasm'});};});},
  async unload(){this.loaded='';},
  abort(){}
 });
 const base=makeBase(false);
 const router=new TextEngineRouter(base,undefined,[],()=>makeBase(false));

 // 1. Stale load('m1') superseded by unload() must reject with Stopped and not claim residentIdentity
 const pLoad=router.load('m1');
 await router.unload();
 resolveLoadA();
 await assert.rejects(pLoad,/Stopped/);
 assert.equal(router.loaded,null);

 // 2. Concurrent recover() calls coalesce onto the single in-flight init()
 base.failed=true;
 const r1=router.recover();
 const r2=router.recover();
 assert.equal(initCalls,1,'concurrent recover() must share one replacement init()');
 resolveInit();
 assert.deepEqual(await Promise.all([r1,r2]),[true,true]);
});

test('createLfmTextRuntime unloads rejected 0-layer WebGPU model when backend is explicitly webgpu',async()=>{
 let unloadCalls=0;
 const adapter={
  loaded:null,
  info:null,
  maxReplyTokens:256,
  supportsExactCount:true,
  nativeToolCalls:false,
  async preflightBackend(){},
  async load(_file,id){
   this.loaded=id;
   this.info={gpuLayerEvidence:'runtime-offload-log',actualGpuLayers:0,totalModelLayers:12};
   return {runtimeLoadMs:10};
  },
  async unload(){unloadCalls++;this.loaded=null;this.info=null;},
  abort(){}
 };
 const manifest={
  runtime:{revision:'rt1'},contextTokens:4096,
  models:[{id:'lfm2-test',revision:'r1',engine:'wllama-lfm2',contextTokens:4096,file:{name:'m.gguf',bytes:4,sha256:'0'.repeat(64)}}]
 };
 const runtime=createLfmTextRuntime({
  adapter,manifest,backend:'webgpu',
  readAssets:()=>({'lfm2-test':{filesPresent:true}}),
  readFile:async()=>new File([new Uint8Array(4)],'m.gguf')
 });
 await assert.rejects(runtime.load('lfm2-test'),/WebGPU offloaded no model layers/);
 assert.equal(adapter.loaded,null,'rejected 0-layer WebGPU model must be unloaded instead of remaining resident');
 assert.ok(unloadCalls>=2,'unload must be called after rejecting 0-layer WebGPU session');
});

test('preparePinnedInWorker skips spawning when pre-aborted, settles on onmessageerror, and times out unresponsive cancel',async()=>{
 // 1. Pre-aborted signal must not spawn a worker
 let spawned=0;
 const preAborted=new AbortController();
 preAborted.abort();
 await assert.rejects(
  preparePinnedInWorker('m1',preAborted.signal,()=>{},()=>{spawned++;return {};}),
  /Stopped/
 );
 assert.equal(spawned,0,'pre-aborted signal must not spawn a worker');

 // 2. onmessageerror settles and terminates worker
 let terminated1=0;
 const ac1=new AbortController();
 const p1=preparePinnedInWorker('m1',ac1.signal,()=>{},()=>{
  const w={
   onmessage:null,onerror:null,onmessageerror:null,
   postMessage(){queueMicrotask(()=>w.onmessageerror());},
   terminate(){terminated1++;}
  };
  return w;
 });
 await assert.rejects(p1,/Model asset worker failed/);
 assert.equal(terminated1,1);

 // 3. Unresponsive worker after abort settles via bounded timeout and terminates worker
 let terminated2=0;
 const ac2=new AbortController();
 const p2=preparePinnedInWorker('m1',ac2.signal,()=>{},()=>{
  const w={
   onmessage:null,onerror:null,onmessageerror:null,
   postMessage(){},
   terminate(){terminated2++;}
  };
  return w;
 },25);
 ac2.abort();
 await assert.rejects(p2,/Stopped/);
 assert.equal(terminated2,1);
});
