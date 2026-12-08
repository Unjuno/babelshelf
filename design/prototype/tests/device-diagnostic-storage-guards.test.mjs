import test from 'node:test';
import assert from 'node:assert/strict';
import {executeDeviceModelTest} from '../src/device-model-test-runner.ts';
import {parseSavedDeviceTestReport,writeSavedDeviceTestReport} from '../src/device-diagnostic-storage.ts';

function runnerFixture(overrides={}){
 const events=[],saved=[];
 let now=100;
 const report={schema:1,createdAt:'2026-12-07T00:00:00.000Z',appBuild:'build-a',bundle:'index-a.js',platform:'Win32',userAgent:'test',standalone:false,connectionMode:'online',onlineSignal:true,checks:[{id:'selected-model',status:'not-run',detail:''}],webgpu:{available:false,fallbackAdapter:null,features:[],limits:{}},wasmThreads:{crossOriginIsolated:false,sharedArrayBuffer:false,sharedWasmMemory:false,prerequisitesReady:false},manualSteps:[],scope:[]};
 const input={
  model:'text-model',mode:'full-cycle',runStartedAt:50,customModel:false,filesPresentAtStart:true,loadedAtStart:true,decisionLoaded:false,busy:false,downloads:true,online:true,role:'text',descriptor:{contextTokens:16384,bytes:500},identity:{revision:'model-r1',runtimeRevision:'runtime-r1',engine:'wllama-lfm3',quantization:'Q4_0'},
  runtime:{
   runExclusive:async run=>{events.push('exclusive:start');try{return await run();}finally{events.push('exclusive:end');}},
   prepare:async()=>{events.push('prepare-model');return {downloadedBytes:10};},verify:async()=>events.push('verify-model'),refreshStatus:async()=>true,
   ensureProductRuntime:async()=>events.push('ensure-runtime'),load:async(_id,context)=>{events.push(`load:${context??'default'}`);return {totalLoadMs:5};},unload:async()=>events.push('unload'),
   count:async()=>{events.push('count');return {prompt_tokens:7};},generate:async(_messages,_tokens,_format,onFirstText)=>{events.push('generate');onFirstText?.();return {text:'{"answer":"READY"}',outputTokens:4,finishReason:'stop',metrics:{runtimeDecodeTokensPerSecond:2}};},
  },
  collectReport:async()=>structuredClone(report),saveReport:async value=>{saved.push(structuredClone(value));},
  setStage:()=>{},setAssetAction:()=>{},setContextTokens:()=>{},setDiagnosticBuild:()=>{},toast:()=>{},
  onStart:()=>{},onFinish:()=>{},now:()=>++now,
  ...overrides,
 };
 return {input,events,saved};
}

test('full-cycle with loadedAtStart true reloads with compact context, measures loadDurationMs, and unloads afterward',async()=>{
 const f=runnerFixture();
 const result=await executeDeviceModelTest(f.input);
 assert.equal(result.modelGeneration.status,'pass');
 assert.equal(result.modelGeneration.loadState,'loaded-for-test');
 assert.equal(result.modelGeneration.testContextTokens,8192);
 assert.equal(result.modelGeneration.configuredContextTokens,16384);
 assert.ok(result.modelGeneration.loadDurationMs>0);
 assert.deepEqual(f.events,['exclusive:start','unload','ensure-runtime','verify-model','load:8192','count','generate','generate','unload','exclusive:end']);
});

test('full-cycle with loadedAtStart true records model-load failureStage and not-loaded loadState if reload fails after unload',async()=>{
 const f=runnerFixture();
 f.input.runtime.load=async()=>{throw Error('OOM');};
 const result=await executeDeviceModelTest(f.input);
 assert.equal(result.modelGeneration.status,'fail');
 assert.equal(result.modelGeneration.failureStage,'model-load');
 assert.equal(result.modelGeneration.loadState,'not-loaded');
});

test('parseSavedDeviceTestReport preserves legacy schema-1 check objects while rejecting non-object check entries',()=>{
 const base={schema:1,createdAt:'2026-12-07T00:00:00.000Z',checks:[{id:'storage',status:'pass',detail:'ok'}]};
 assert.ok(parseSavedDeviceTestReport(JSON.stringify(base)));
 assert.ok(parseSavedDeviceTestReport(JSON.stringify({...base,checks:[{legacy:true}]})));
 assert.equal(parseSavedDeviceTestReport(JSON.stringify({...base,checks:[null]})),null);
 assert.equal(parseSavedDeviceTestReport(JSON.stringify({...base,checks:['bad']})),null);
 assert.equal(parseSavedDeviceTestReport(JSON.stringify({...base,checks:[[]]})),null);
});

test('writeSavedDeviceTestReport accepts loadMetrics with undefined optional properties while rejecting unknown keys',()=>{
 const mem=new Map();
 const storage={setItem:(k,v)=>mem.set(k,v)};
 const reportWithUndefined={
  schema:1,createdAt:'2026-12-07T00:00:00.000Z',checks:[{id:'selected-model',status:'pass',detail:'ok'}],
  modelGeneration:{
   status:'pass',model:'text-model',modelRevision:'r1',runtimeRevision:'rt1',
   loadMetrics:{totalLoadMs:120,executionBackend:undefined,gpuFallbackReason:undefined}
  }
 };
 const saved=writeSavedDeviceTestReport(storage,reportWithUndefined);
 assert.equal(saved.modelGeneration.loadMetrics.totalLoadMs,120);
 assert.equal('executionBackend' in saved.modelGeneration.loadMetrics,false);

 const reportWithUnknownKey={
  ...reportWithUndefined,
  modelGeneration:{
   ...reportWithUndefined.modelGeneration,
   loadMetrics:{totalLoadMs:120,unexpectedField:1}
  }
 };
 assert.throws(()=>writeSavedDeviceTestReport(storage,reportWithUnknownKey),/Invalid device test report/);
});
