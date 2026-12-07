/// <reference lib="webworker" />
// Compatible D1 Q4 token-embedding graphs can use com.microsoft::GatherBlockQuantized.
// The built-in D1 manifest is Q8; keep the full pinned JSEP bundle so a Q4 graph
// unsupported by WebGPU can fall back to the WASM provider that implements this op.
import * as ort from 'onnxruntime-web';
import wasmURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jsep.wasm?url';
import mjsURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jsep.mjs?url';
import {PreTrainedTokenizer,env} from '@huggingface/transformers';
import {decisionManifest,decisionModelDescriptor,decisionStatus,prepareDecision,readDecisionFile,readCustomDecisionFile} from './decision-assets';
import type {CustomDecisionModel} from './model-registry-contract.ts';
import {DecisionContextError,encodeDecision,decisionAnswer,validateDecisionQuestion,type DecisionQuestion} from './decision';
import {createDecisionSession} from './decision-execution';
import {probeDecisionWebGPU} from './decision-webgpu';
import {decisionBackendConstraintForModel,decisionBackendForModel} from './decision-backend';
import {onnxGraphExternalDataLocation,onnxGraphHasOperator} from './onnx-graph';
import {preferHighPerformanceAdapterRequests} from './webgpu-preference.ts';
// Apply before session creation; ONNX Runtime passes this preference to
// requestAdapter. It does not prove which adapter or execution path is used.
ort.env.webgpu.powerPreference='high-performance';
const networkFetch=globalThis.fetch.bind(globalThis);
preferHighPerformanceAdapterRequests((globalThis.navigator as Navigator&{gpu?:{requestAdapter:(options?:{powerPreference?:'high-performance'|'low-power'})=>Promise<unknown>}}|undefined)?.gpu);
const localRuntime=new Set([wasmURL,mjsURL].map(url=>new URL(url,location.href).href));
globalThis.fetch=(input,options)=>{const url=typeof input==='string'?input:input instanceof URL?input.href:input.url;return localRuntime.has(new URL(url,location.href).href)?networkFetch(input,options):Promise.reject(Error('Network disabled for decisions'));};
env.allowRemoteModels=false;env.allowLocalModels=false;
ort.env.wasm.wasmPaths={wasm:wasmURL,mjs:mjsURL};ort.env.wasm.proxy=false;ort.env.logLevel='error';
let controller:AbortController|undefined,busy=false,session:ort.InferenceSession|null=null,tok:PreTrainedTokenizer|null=null,config:any,device:'webgpu'|'wasm'='wasm',activeModel:ReturnType<typeof decisionModelDescriptor>|undefined;
const check=()=>{if(controller?.signal.aborted)throw Error('Stopped');};
const i64=(values:number[],dims:number[])=>new ort.Tensor('int64',BigInt64Array.from(values,BigInt),dims);
const matchesActiveModel=(descriptor:ReturnType<typeof decisionModelDescriptor>)=>!!activeModel&&activeModel.id===descriptor.id&&activeModel.revision===descriptor.revision;
async function unload(){const old=session;session=null;tok=null;config=undefined;activeModel=undefined;if(old)await old.release();}
async function load(model:string|CustomDecisionModel,progress:(s:string)=>void){
 const descriptor=decisionModelDescriptor(model);if(session&&tok&&matchesActiveModel(descriptor))return {prepared:true,loaded:true,device,model:descriptor.id,revision:descriptor.revision};if(session)await unload();
 const files=new Map<string,File>();for(const pin of descriptor.files){check();files.set(pin.path,descriptor.custom?await readCustomDecisionFile(model as CustomDecisionModel,pin.path,controller!.signal,progress):await readDecisionFile(pin.path,controller!.signal,progress));}check();
 const parsed=JSON.parse(await files.get('config.json')!.text());if(parsed.model_type!=='d1_omni'||parsed.max_length!==descriptor.contextTokens)throw Error('Decision model config incompatible');
 const tokenizer=new PreTrainedTokenizer(JSON.parse(await files.get('tokenizer.json')!.text()),JSON.parse(await files.get('tokenizer_config.json')!.text()));check();
 encodeDecision(tokenizer,'Compatibility check',{type:'noul',instructions:'Is this text?'},descriptor.inputLimit);
 const graph=new Uint8Array(await files.get('onnx/model_quantized.onnx')!.arrayBuffer()),data=new Uint8Array(await files.get('onnx/model_quantized.onnx_data')!.arrayBuffer()),externalDataLocation=onnxGraphExternalDataLocation(graph);check();const requiresGatherBlockQuantized=onnxGraphHasOperator(graph,'GatherBlockQuantized');
 device='wasm';const gpu=(globalThis.navigator as Navigator&{gpu?:{requestAdapter:(options?:{powerPreference?:'high-performance'|'low-power'})=>Promise<unknown>}}|undefined)?.gpu;const knownQ8D1=descriptor.id===decisionManifest.id&&decisionManifest.conversion.dtype==='q8',backendInput={modelId:descriptor.id,quantization:knownQ8D1?'q8':undefined,requiresGatherBlockQuantized},constraint=decisionBackendConstraintForModel(backendInput);const probe=constraint?'unavailable':await probeDecisionWebGPU(gpu,8000,controller!.signal);check();const backend=decisionBackendForModel({...backendInput,webgpuAvailable:probe==='available'});device=backend.backend;if('reason' in backend)progress('WebGPU skipped · '+backend.reason+' · using WASM');progress('Loading · '+(device==='webgpu'?'WebGPU':'WASM'));
 let webgpuFallbackReason:string|undefined;
 const execution=await createDecisionSession({preferred:device,create:backend=>ort.InferenceSession.create(graph,{executionProviders:[backend],graphOptimizationLevel:'all',externalData:[{path:externalDataLocation,data}]}),check,onFallback:error=>{webgpuFallbackReason=error instanceof Error?error.message:String(error);progress('WebGPU unavailable · switching to WASM · '+webgpuFallbackReason.slice(0,240));}});device=execution.device;const loaded=execution.session;
 try{check();const inputs=['input_ids','attention_mask','prefix_len','marker_pos','marker_mask','qtype'];if(loaded.inputNames.length!==inputs.length||inputs.some(name=>!loaded.inputNames.includes(name))||!loaded.outputNames.includes('logits'))throw Error('Decision graph incompatible');session=loaded;tok=tokenizer;config=parsed;activeModel=descriptor;return {prepared:true,loaded:true,device,model:descriptor.id,revision:descriptor.revision,...(webgpuFallbackReason?{webgpuFallbackReason}:{})};}catch(e){await loaded.release();throw e;}
}
async function classify(state:string,question:DecisionQuestion){
 if(!session||!tok||!config||!activeModel)throw Error('Decision model not loaded');validateDecisionQuestion(question);const encoded=encodeDecision(tok,state,question,activeModel.inputLimit),n=encoded.ids.length,k=encoded.markers.length,start=performance.now();check();
 const inputs={input_ids:i64(encoded.ids,[1,n]),attention_mask:i64(Array(n).fill(1),[1,n]),prefix_len:i64([0],[1]),marker_pos:i64(encoded.markers,[1,k]),marker_mask:i64(Array(k).fill(1),[1,k]),qtype:i64([encoded.qtype],[1])};let result:Record<string,ort.Tensor>={};
 try{result=await session.run(inputs);check();const logits=result.logits;if(logits.type!=='float32'||logits.dims.length!==2||logits.dims[0]!==1||logits.dims[1]!==k)throw Error('Decision output incompatible');return {answer:decisionAnswer(question,Array.from(logits.data as Float32Array),config.temperatures??{}),inputTokens:n,elapsedMs:performance.now()-start,device,scope:'text-only',model:activeModel.id,revision:activeModel.revision};}finally{Object.values(result).forEach(t=>t.dispose());Object.values(inputs).forEach(t=>t.dispose());}
}
self.onmessage=async({data})=>{
 if(data.type==='abort'){controller?.abort();return;}if(busy){self.postMessage({id:data.id,error:'Decision model busy'});return;}busy=true;controller=new AbortController();
 const progress=(text:string)=>self.postMessage({id:data.id,progress:text});
 try{let value:any;
  if(data.type==='status'){const requested=decisionModelDescriptor(data.model??decisionManifest.id);value={...await decisionStatus(controller.signal,progress,data.model??decisionManifest.id),loaded:!!session&&matchesActiveModel(requested),...(session?{device,model:activeModel?.id}:{})};}
  else if(data.type==='prepare')value=await prepareDecision(data.allowNetwork===true,controller.signal,progress,networkFetch,data.model??decisionManifest.id,data.localFiles);
  else if(data.type==='load')value=await load(data.model??decisionManifest.id,progress);
  else if(data.type==='unload'){await unload();value={loaded:false};}
  else if(data.type==='classify'){const requested=decisionModelDescriptor(data.model??decisionManifest.id);if(!matchesActiveModel(requested))throw Error('Selected Decision model is not loaded');value=await classify(data.state,data.question);}
  else throw Error('Unknown decision operation');check();self.postMessage({id:data.id,value});
 }catch(e){self.postMessage({id:data.id,error:controller.signal.aborted?'Stopped':(e as Error).message,...(!controller.signal.aborted&&e instanceof DecisionContextError?{code:e.code}:{})});}finally{busy=false;controller=undefined;}
};
