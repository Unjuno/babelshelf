import test from 'node:test';
import assert from 'node:assert/strict';
import {executeDeviceModelTest} from '../src/device-model-test-runner.ts';

function fixture(overrides={}){
 const events=[],toasts=[],state={stage:'',action:null,context:undefined,build:''},saved=[];
 let started=false,finished=false,now=100;
 const report={schema:1,createdAt:'2026-11-30T00:00:00.000Z',appBuild:'build-a',bundle:'index-a.js',platform:'Win32',userAgent:'test',standalone:false,connectionMode:'online',onlineSignal:true,checks:[{id:'selected-model',status:'not-run',detail:''}],webgpu:{available:false,fallbackAdapter:null,features:[],limits:{}},wasmThreads:{crossOriginIsolated:false,sharedArrayBuffer:false,sharedWasmMemory:false,prerequisitesReady:false},manualSteps:[],scope:[]};
 const input={
  model:'text-model',mode:'quick',runStartedAt:50,customModel:false,filesPresentAtStart:true,loadedAtStart:false,decisionLoaded:false,busy:false,downloads:true,online:true,role:'text',descriptor:{contextTokens:4096,bytes:100},identity:{revision:'model-r1',runtimeRevision:'runtime-r1',engine:'wllama-lfm3',quantization:'Q4_0'},
  runtime:{
   runExclusive:async run=>{events.push('exclusive:start');try{return await run();}finally{events.push('exclusive:end');}},
   prepare:async()=>{events.push('prepare-model');return {downloadedBytes:10};},verify:async()=>events.push('verify-model'),refreshStatus:async()=>true,
   ensureProductRuntime:async()=>events.push('ensure-runtime'),load:async(_id,context)=>{events.push(`load:${context??'default'}`);return {totalLoadMs:2};},unload:async()=>events.push('unload'),
   count:async()=>{events.push('count');return {prompt_tokens:7};},generate:async(_messages,_tokens,_format,onFirstText)=>{events.push('generate');onFirstText?.();return {text:'{"answer":"READY"}',outputTokens:4,finishReason:'stop',metrics:{runtimeDecodeTokensPerSecond:2}};},
  },
  collectReport:async()=>{events.push('collect-report');return structuredClone(report);},saveReport:async value=>{events.push('save-report');saved.push(structuredClone(value));},
  setStage:value=>{state.stage=value;},setAssetAction:value=>{state.action=value;},setContextTokens:value=>{state.context=value;},setDiagnosticBuild:value=>{state.build=value;},toast:value=>toasts.push(value),
  onStart:()=>{started=true;},onFinish:()=>{finished=true;},now:()=>++now,
  ...overrides,
 };
 return {input,events,toasts,state,saved,get started(){return started;},get finished(){return finished;}};
}

test('selected-model quick check owns load, count, exact answer validation, report save and test-only unload',async()=>{
 const f=fixture();const result=await executeDeviceModelTest(f.input);
 assert.equal(result.modelGeneration.status,'pass');assert.equal(result.modelGeneration.loadState,'loaded-for-test');assert.equal(result.modelGeneration.inputTokens,7);assert.equal(result.modelGeneration.answerCharacters,5);
 assert.deepEqual(f.events,['exclusive:start','ensure-runtime','load:4096','count','generate','unload','exclusive:end','collect-report','save-report']);
 assert.equal(result.checks[0].status,'pass');assert.equal(f.saved.length,1);assert.equal(f.started,true);assert.equal(f.finished,true);assert.equal(f.state.build,'build-a');assert.equal(f.toasts.at(-1),'Device and model test complete');
});

test('already-loaded model remains loaded when the diagnostic finishes',async()=>{
 const f=fixture({loadedAtStart:true});await executeDeviceModelTest(f.input);
 assert.ok(f.events.includes('load:default'));assert.equal(f.events.includes('unload'),false);
});

test('full cycle checks runtime before model files, records asset metrics, then runs a warm sample',async()=>{
 const f=fixture({mode:'full-cycle',filesPresentAtStart:false,descriptor:{contextTokens:16384,bytes:500},identity:{revision:'model-r1',runtimeRevision:'runtime-r1',engine:'wllama-lfm3',quantization:'Q4_0'}});
 const result=await executeDeviceModelTest(f.input);
 assert.deepEqual(f.events,['exclusive:start','ensure-runtime','prepare-model','load:8192','count','generate','generate','unload','exclusive:end','collect-report','save-report']);
 assert.equal(result.modelGeneration.status,'pass');assert.equal(result.modelGeneration.assetState,'prepared');assert.equal(result.modelGeneration.expectedModelBytes,500);assert.equal(result.modelGeneration.downloadedBytes,10);
 assert.equal(result.modelGeneration.configuredContextTokens,16384);assert.equal(result.modelGeneration.testContextTokens,8192);assert.equal(result.modelGeneration.warmOutputTokens,4);assert.equal(result.modelGeneration.warmDurationMs>0,true);
});

test('stopped generation is recorded safely and releases a model loaded by the test',async()=>{
 const f=fixture();f.input.runtime.generate=async()=>{throw Object.assign(Error('Stopped'),{code:'stopped'});};
 const result=await executeDeviceModelTest(f.input);
 assert.equal(result.modelGeneration.status,'stopped');assert.equal(result.modelGeneration.failureStage,'generation');assert.equal(result.modelGeneration.failureType,'stopped');
 assert.ok(f.events.includes('unload'));assert.equal(JSON.stringify(f.saved).includes('Stopped'),false);assert.equal(result.checks[0].status,'warning');
});

test('a Decision session blocks the model test before progress or runtime work',async()=>{
 const f=fixture({decisionLoaded:true});const result=await executeDeviceModelTest(f.input);
 assert.equal(result,null);assert.deepEqual(f.events,[]);assert.equal(f.started,false);assert.equal(f.finished,false);assert.deepEqual(f.toasts,['Unload the Decision model before testing the selected Text model']);
});

test('full-cycle refusal while Offline never downloads model files',async()=>{
 const f=fixture({mode:'full-cycle',filesPresentAtStart:false,online:false});const result=await executeDeviceModelTest(f.input);
 assert.equal(result.modelGeneration.status,'fail');assert.equal(result.modelGeneration.failureType,'offline-signal');assert.equal(f.events.includes('prepare-model'),false);assert.equal(f.finished,true);
});

test('the separate warm sample uses its own output budget and retains no draft in the failure report',async()=>{
 const f=fixture({mode:'full-cycle'});
 const budgets=[];
 f.input.runtime.generate=async(_messages,limit)=>{
  budgets.push(limit);
  return budgets.length===1?{text:'A complete first answer.',finishReason:'stop'}:{text:'private unfinished draft',outputTokens:limit};
 };
 const report=await executeDeviceModelTest(f.input);
 assert.deepEqual(budgets,[128,64]);
 assert.equal(report.modelGeneration.status,'fail');
 assert.equal(report.modelGeneration.failureType,'incomplete-output');
 assert.equal(report.modelGeneration.failureStage,'warm-generation');
 assert.equal(report.modelGeneration.warmOutputTokens,64);
 assert.equal(f.events.filter(event=>event==='unload').length,1);
 assert.ok(!JSON.stringify(f.saved).includes('private unfinished draft'));
});
