import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {isAbsolute} from 'node:path';
import {rolldown} from 'rolldown';
import {withTensorResources} from '../src/tensor-resources.ts';

async function bundleCjs(relPath,extraExternals=[]){
 const bundle=await rolldown({input:fileURLToPath(new URL(relPath,import.meta.url)),external:id=>extraExternals.includes(id)||!isAbsolute(id)});
 const source=(await bundle.generate({format:'cjs'})).output[0].code;
 await bundle.close();
 return source;
}

const visionWorkerSource=await bundleCjs('../src/vision-worker.ts',['./tensor-resources']);
const decisionWorkerSource=await bundleCjs('../src/decision-worker.ts');
const useDecisionSource=await bundleCjs('../src/useDecision.ts');

test('vision-worker reloads and disposes previous instances when switching model revision, and cleans up partial processor on load failure',async()=>{
 const events=[],messages=[],manifest={id:'lfm25-vl-450m-q4f16',revision:'builtin-rev',runtime:'fixture-runtime'};
 let failNextModelLoad=false,loadCount=0;
 const tensor=name=>({dims:[1,2],dispose(){},slice(){return tensor('sliced');}});
 const makeProcessor=tag=>{
  const p=async()=>({input_ids:tensor('input-ids'),pixel_values:tensor('pixel-values')});
  p.apply_chat_template=()=>tag;
  p.batch_decode=()=>[`decoded:${tag}`];
  p.dispose=async()=>{events.push(`dispose-processor:${tag}`);};
  return p;
 };
 const makeModel=tag=>({
  async generate(){events.push(`generate:${tag}`);return tensor('outputs');},
  async dispose(){events.push(`dispose-model:${tag}`);}
 });
 const self={navigator:{gpu:{}},postMessage(message){messages.push(message);}};
 const require=id=>{
  if(id==='@huggingface/transformers')return {
   env:{},
   AutoProcessor:{from_pretrained:async(modelId,opts)=>{const tag=`${modelId}@${opts.revision}#${++loadCount}`;events.push(`load-processor:${tag}`);return makeProcessor(tag);}},
   AutoModelForImageTextToText:{from_pretrained:async(modelId,opts)=>{const tag=`${modelId}@${opts.revision}#${loadCount}`;if(failNextModelLoad){failNextModelLoad=false;throw Error('Model load failed');}events.push(`load-model:${tag}`);return makeModel(tag);}},
   RawImage:{read:async()=>({width:320,height:240})}
  };
  if(id.endsWith('?url'))return {default:'https://local.invalid/runtime/'+(id.includes('.wasm')?'runtime.wasm':'runtime.mjs')};
  if(id==='./transformers-runtime')return {configureLocalTransformerRuntime(){}};
  if(id==='./vision-assets')return {visionManifest:manifest,visionReady:async()=>true,visionRuntimeResponse:async()=>new Response('')};
  if(id==='./custom-vision-assets.ts')return {
   customVisionModelDescriptor:custom=>({model:custom.id,revision:custom.revision,runtime:'custom-runtime'}),
   customVisionReady:async()=>true,
   customVisionRuntimeResponse:async()=>new Response(''),
   readCustomVisionFile:async()=>new Uint8Array(),
   validateCustomVisionModel:custom=>custom
  };
  if(id==='./vision-webgpu.ts')return {requireVisionWebGPU:async()=>{}};
  if(id==='./vision-output.ts')return {validateVisionOutput:value=>value};
  if(id==='./tensor-resources')return {withTensorResources};
  throw Error('Unexpected import '+id);
 };
 vm.runInNewContext(visionWorkerSource,{require,exports:{},self,Blob,URL,Response,AbortController,location:{href:'https://local.invalid/'}});
 const img=new Blob(['image'],{type:'image/png'});
 const customRev1={id:'custom-vl',revision:'rev-1'};
 const customRev2={id:'custom-vl',revision:'rev-2'};

 // 1. Initial load of custom rev-1
 await self.onmessage({data:{id:1,type:'describe',model:'custom-vl',customModel:customRev1,image:img,prompt:'Check'}});
 assert.equal(messages.at(-1).value.revision,'rev-1');
 assert.match(messages.at(-1).value.text,/^decoded:custom-vl@rev-1#1$/);

 // 2. Same revision reuses loaded processor/model without reloading
 await self.onmessage({data:{id:2,type:'describe',model:'custom-vl',customModel:customRev1,image:img,prompt:'Check again'}});
 assert.equal(loadCount,1);

 // 3. Switching to rev-2 disposes rev-1 and reloads rev-2
 await self.onmessage({data:{id:3,type:'describe',model:'custom-vl',customModel:customRev2,image:img,prompt:'Check rev-2'}});
 assert.equal(messages.at(-1).value.revision,'rev-2');
 assert.match(messages.at(-1).value.text,/^decoded:custom-vl@rev-2#2$/);
 assert.ok(events.includes('dispose-model:custom-vl@rev-1#1'));
 assert.ok(events.includes('dispose-processor:custom-vl@rev-1#1'));

 // 4. Switching back to builtin where model load fails cleans up partial processor and does not retain it
 failNextModelLoad=true;
 await self.onmessage({data:{id:4,type:'describe',model:manifest.id,image:img,prompt:'Fail model load'}});
 assert.equal(messages.at(-1).error,'Model load failed');
 assert.ok(events.includes('dispose-processor:lfm25-vl-450m@builtin-rev#3'));

 // 5. Subsequent retry for builtin succeeds cleanly with a fresh load
 await self.onmessage({data:{id:5,type:'describe',model:manifest.id,image:img,prompt:'Retry builtin'}});
 assert.equal(messages.at(-1).value.revision,'builtin-rev');
 assert.match(messages.at(-1).value.text,/^decoded:lfm25-vl-450m@builtin-rev#4$/);
});

test('decision-worker checks revision on load, status, and classify when a custom model revision changes',async()=>{
 const events=[],messages=[],manifest={id:'builtin-d1',conversion:{dtype:'q8',revision:'builtin-rev'},inputLimit:512,contextTokens:1024,files:[]};
 let sessionCounter=0;
 const makeDescriptor=model=>typeof model==='string'?{id:model,revision:'builtin-rev',custom:false,contextTokens:1024,inputLimit:512,files:[{path:'config.json'},{path:'tokenizer.json'},{path:'tokenizer_config.json'},{path:'onnx/model_quantized.onnx'},{path:'onnx/model_quantized.onnx_data'}]}:{id:model.id,revision:model.revision,custom:true,contextTokens:1024,inputLimit:512,files:[{path:'config.json'},{path:'tokenizer.json'},{path:'tokenizer_config.json'},{path:'onnx/model_quantized.onnx'},{path:'onnx/model_quantized.onnx_data'}]};
 const self={navigator:{},postMessage(message){messages.push(message);}};
 const fileObj=text=>({text:async()=>text,arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer});
 const require=id=>{
  if(id==='onnxruntime-web')return {
   env:{webgpu:{},wasm:{}},
   Tensor:class{constructor(type,data,dims){this.type=type;this.data=data;this.dims=dims;}dispose(){}},
   InferenceSession:{create:async()=>{const idx=++sessionCounter;events.push(`create-session:${idx}`);return {inputNames:['input_ids','attention_mask','prefix_len','marker_pos','marker_mask','qtype'],outputNames:['logits'],run:async()=>({logits:{type:'float32',dims:[1,2],data:new Float32Array([0.1,0.9]),dispose(){}}}),release:async()=>{events.push(`release-session:${idx}`);}};}}
  };
  if(id.endsWith('?url'))return {default:'https://local.invalid/runtime/'+(id.includes('.wasm')?'runtime.wasm':'runtime.mjs')};
  if(id==='@huggingface/transformers')return {env:{},PreTrainedTokenizer:class{}};
  if(id==='./decision-assets')return {
   decisionManifest:manifest,
   decisionModelDescriptor:makeDescriptor,
   decisionStatus:async()=>({prepared:true}),
   prepareDecision:async()=>({prepared:true}),
   readDecisionFile:async p=>fileObj(p==='config.json'?JSON.stringify({model_type:'d1_omni',max_length:1024}):'{}'),
   readCustomDecisionFile:async(_m,p)=>fileObj(p==='config.json'?JSON.stringify({model_type:'d1_omni',max_length:1024}):'{}')
  };
  if(id==='./decision')return {
   DecisionContextError:class extends Error{},
   encodeDecision:()=>({ids:[1,2],markers:[0,1],qtype:0}),
   decisionAnswer:()=>({label:'yes'}),
   validateDecisionQuestion(){}
  };
  if(id==='./decision-execution')return {createDecisionSession:async({preferred,create})=>({device:preferred,session:await create(preferred)})};
  if(id==='./decision-webgpu')return {probeDecisionWebGPU:async()=>'unavailable'};
  if(id==='./decision-backend')return {decisionBackendConstraintForModel:()=>null,decisionBackendForModel:()=>({backend:'wasm'})};
  if(id==='./onnx-graph')return {onnxGraphExternalDataLocation:()=>'model_quantized.onnx_data',onnxGraphHasOperator:()=>false};
  if(id==='./webgpu-preference.ts')return {preferHighPerformanceAdapterRequests(){}};
  throw Error('Unexpected import '+id);
 };
 vm.runInNewContext(decisionWorkerSource,{require,exports:{},self,URL,AbortController,BigInt64Array,Float32Array,Uint8Array,performance,fetch:async()=>{throw Error('no network');},location:{href:'https://local.invalid/'}});
 const rev1={id:'custom-d1',revision:'rev-1'};
 const rev2={id:'custom-d1',revision:'rev-2'};

 // Load rev-1
 await self.onmessage({data:{id:1,type:'load',model:rev1}});
 assert.equal(messages.at(-1).value.loaded,true);
 assert.equal(messages.at(-1).value.revision,'rev-1');

 // Status for rev-2 must report loaded: false
 await self.onmessage({data:{id:2,type:'status',model:rev2}});
 assert.equal(messages.at(-1).value.loaded,false);

 // Classify for rev-2 must reject rather than running rev-1 session
 await self.onmessage({data:{id:3,type:'classify',model:rev2,state:'hello',question:{type:'noul',instructions:'ok?'}}});
 assert.equal(messages.at(-1).error,'Selected Decision model is not loaded');

 // Load rev-2 must release rev-1 session and load rev-2
 await self.onmessage({data:{id:4,type:'load',model:rev2}});
 assert.equal(messages.at(-1).value.revision,'rev-2');
 assert.ok(events.includes('release-session:1'));
 assert.ok(events.includes('create-session:2'));

 // Status and classify for rev-2 now succeed
 await self.onmessage({data:{id:5,type:'status',model:rev2}});
 assert.equal(messages.at(-1).value.loaded,true);
 await self.onmessage({data:{id:6,type:'classify',model:rev2,state:'hello',question:{type:'noul',instructions:'ok?'}}});
 assert.equal(messages.at(-1).value.revision,'rev-2');
});

test('useDecision releases acquired lease when selection/epoch changes during acquire or load without clobbering newer epoch',async()=>{
 const refs=[],states=[];
 let hookIdx=0,stateIdx=0,effectFn=null,effectCleanup=null,effectDeps=null;
 const leases=[];
 let pendingAcquire=null,pendingLoad=null;
 const reactMock={
  useRef(initial){const i=hookIdx++;if(!(i in refs))refs[i]={current:initial};return refs[i];},
  useState(initial){const i=stateIdx++;if(!(i in states))states[i]=initial;return [states[i],v=>{states[i]=v;}];},
  useEffect(fn,deps){effectFn=fn;effectDeps=deps;}
 };
 const flushEffect=(prevDeps)=>{
  const changed=!prevDeps||!effectDeps||prevDeps.length!==effectDeps.length||prevDeps.some((d,i)=>d!==effectDeps[i]);
  if(changed){effectCleanup?.();effectCleanup=effectFn?.()??null;}
  return effectDeps;
 };
 class FakeClient{
  active=false;loaded=false;working=false;
  dispose(){this.active=false;this.loaded=false;}
  stop(){}
  call(op){
   if(op==='status')return Promise.resolve({prepared:true,loaded:false});
   if(op==='load')return new Promise((resolve,reject)=>{pendingLoad={resolve,reject};});
   if(op==='classify')return Promise.resolve({answer:'ok'});
   return Promise.resolve({loaded:false});
  }
 }
 const leaseManager={
  acquire(){
   return new Promise(resolve=>{
    const lease={id:leases.length+1,released:0,release:async()=>{lease.released++;}};
    leases.push(lease);
    pendingAcquire=()=>resolve(lease);
   });
  }
 };
 const exportsObj={};
 const require=id=>{
  if(id==='react')return reactMock;
  if(id==='./decision-assets')return {decisionManifest:{id:'builtin-d1',conversion:{revision:'r0'},inputLimit:512},decisionModelDescriptor:m=>typeof m==='string'?{id:m,revision:'r0',inputLimit:512}:{id:m.id,revision:m.revision,inputLimit:512}};
  if(id==='./decision-port')return {pinDecisionIdentity:v=>v};
  if(id==='./decision-control')return {DecisionClient:FakeClient};
  if(id==='./inference-lease')return {inferenceLeaseManager:leaseManager};
  throw Error('Unexpected import '+id);
 };
 vm.runInNewContext(useDecisionSource,{require,exports:exportsObj,URL});
 const render=(model,customModels)=>{hookIdx=0;stateIdx=0;return exportsObj.useDecision(model,customModels);};

 // Render 1: custom-d1 rev-1
 const customRev1=[{id:'custom-d1',revision:'rev-1'}];
 const customRev2=[{id:'custom-d1',revision:'rev-2'}];
 let api1=render('custom-d1',customRev1);
 let deps=flushEffect(null);

 // Start load() on rev-1; it pauses inside acquire()
 const loadPromise1=api1.load();
 // Before acquire resolves, switch to rev-2 and run effect cleanup
 render('custom-d1',customRev2);
 deps=flushEffect(deps);
 // Now resolve lease #1 for the stale rev-1 load
 pendingAcquire();
 await assert.rejects(loadPromise1,/Decision selection changed/);
 assert.equal(leases[0].released,1,'stale lease acquired after epoch change must be released immediately');

 // Start load() on rev-2; resolve acquire, then pause in client.call('load')
 const api2=render('custom-d1',customRev2);
 const loadPromise2=api2.load();
 pendingAcquire();
 await new Promise(r=>setImmediate(r));
 // Switch back to rev-1 while client.call('load') is in flight
 render('custom-d1',customRev1);
 deps=flushEffect(deps);
 // Resolve stale load call with loaded:true
 pendingLoad.resolve({prepared:true,loaded:true,device:'wasm'});
 await assert.rejects(loadPromise2,/Decision selection changed/);
 assert.equal(leases[1].released,1,'stale lease held across load() must be released when epoch changed');

 // Start classify() on rev-1; pause in temporary lease acquire, then switch to rev-2
 const api3=render('custom-d1',customRev1);
 const classifyPromise=api3.classify('state',{type:'noul',instructions:'ok?'});
 render('custom-d1',customRev2);
 flushEffect(deps);
 pendingAcquire();
 await assert.rejects(classifyPromise,/Decision selection changed/);
 assert.equal(leases[2].released,1,'temporary classify lease must be released when selection changes before call');
});
