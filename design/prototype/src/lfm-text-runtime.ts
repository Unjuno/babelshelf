import {textContextOptions} from '../../../dist/local-engines.js';
import {createTextInference} from './text-inference.ts';
import type {TextRuntime,EngineGenerationFormat,NativeToolPlanFormat} from './text-inference-contract.ts';
import {createStructuredGrammar,createStructuredSchema} from './structured-grammar.ts';
import {PlannerOutputError} from './planner-error.ts';
import {nativeFinalActionBinding} from './native-output-format.ts';
import {safeRuntimeLoadMetrics,safeRuntimeGenerationProgress,type RuntimeExecutionBackend,type RuntimeGenerationProgress,type RuntimeGpuFallbackReason,type RuntimePromptCacheMode} from './runtime-metrics-contract.ts';
// @ts-expect-error Shared native-tool transport bound is JavaScript.
import {MAX_NATIVE_TOOL_CALLS,MAX_NATIVE_TOOL_DEFINITIONS} from '../../../dist/lfm-adapter.js';

type Adapter={readonly loaded?:string|null;readonly nativeToolCalls?:boolean;readonly info?:{requestedThreads?:number;activeThreads?:number;requestedBatchTokens?:number;requestedMicroBatchTokens?:number;requestedCheckpointLimit?:number;requestedCheckpointMinTokens?:number;actualGpuLayers?:number|null;totalModelLayers?:number|null;gpuLayerEvidence?:'cpu-route-requested'|'runtime-offload-log'|'unobserved';workerResources?:{compat?:boolean}}|null;readonly supportsExactCount:boolean;readonly maxReplyTokens:number;preflightBackend?:(backend:'cpu'|'webgpu')=>Promise<void>|void;load:(file:File,id:string,options:{backend:'cpu'|'webgpu';preflighted?:boolean})=>Promise<unknown>;unload:()=>Promise<void>;abort:()=>void;onProgress?:(value:string)=>void;count:(messages:any[],options:{json:boolean;tools?:NativeToolPlanFormat['tools'];skipThinking?:boolean})=>Promise<number>;generate:(messages:any[],options:{json:boolean;maxTokens:number;onAnswerPreview?:(text:string)=>void;onGenerationProgress?:(progress:RuntimeGenerationProgress)=>void;jsonSchema?:Record<string,unknown>;tools?:NativeToolPlanFormat['tools'];skipThinking?:boolean})=>Promise<{text:string;assistantContent?:string;finishReason?:string;toolCalls?:{id?:string;name:string;arguments:Record<string,unknown>}[];inputTokens?:number|null;outputTokens?:number;promptCacheMode?:RuntimePromptCacheMode;firstContentMs?:number|null;totalMs?:number;tokensPerSecond?:number|null;timings?:{prompt_ms?:number;predicted_ms?:number;predicted_per_second?:number;prompt_n?:number;cache_n?:number}|null}>};
type Manifest={contextTokens:number;runtime:{revision:string};models:{id:string;revision:string;engine?:string;contextTokens:number;maxReplyTokens?:number;file:{name:string;bytes:number}}[]};
function observedExecutionBackend(requested:'cpu'|'webgpu',info:Adapter['info']):RuntimeExecutionBackend|undefined{
 if(requested==='cpu')return 'cpu-wasm';
 const actual=info?.actualGpuLayers,total=info?.totalModelLayers;
 if(info?.gpuLayerEvidence!=='runtime-offload-log'||typeof actual!=='number'||typeof total!=='number'||!Number.isSafeInteger(actual)||!Number.isSafeInteger(total)||total<1||actual<1||actual>total)return;
 return 'webgpu';
}
function isNativePlanFormat(format:EngineGenerationFormat|undefined):format is NativeToolPlanFormat{return !!format&&typeof format==='object'&&format.type==='native-tool-plan';}
function validateNativeTools(tools:NativeToolPlanFormat['tools']){if(!Array.isArray(tools)||!tools.length||tools.length>MAX_NATIVE_TOOL_DEFINITIONS||new Set(tools.map(tool=>tool?.function?.name)).size!==tools.length||tools.some(tool=>tool?.type!=='function'||Object.hasOwn(tool,'defer_loading')||!tool.function||typeof tool.function.name!=='string'||!/^[a-z][a-z0-9_.-]{0,63}$/.test(tool.function.name)||typeof tool.function.description!=='string'||!tool.function.description||tool.function.description.length>1000||!tool.function.parameters||typeof tool.function.parameters!=='object'||Array.isArray(tool.function.parameters)))throw Error('Invalid native tool plan');return tools;}
function normalizeNativeCompletion(output:Awaited<ReturnType<Adapter['generate']>>,tools:NativeToolPlanFormat['tools']):{text:string;assistantContent?:string}{
 const calls=output.toolCalls??[];
 if(!Array.isArray(calls)||calls.length>MAX_NATIVE_TOOL_CALLS)throw new PlannerOutputError('Invalid native tool calls','', 'native-tool-call');
 if(!calls.length){
  if(typeof output.text!=='string'||!output.text.trim())throw new PlannerOutputError('Empty native completion','', 'native-tool-call');
  // Native chat completion may end with ordinary prose. It can only become a
  // read-only answer; never parse its contents as actions or fabricate sources.
  // The planner still requires visible successful evidence, validates original
  // citations and rejects incomplete output before this answer can be shown.
  return {text:JSON.stringify({action:'answer',query:'',reply:{status:'answered',answer:output.text,sources:[]}})};
 }
 const functions=new Map(tools.map(tool=>[tool.function.name,tool]));
 const normalized=calls.map(call=>{
  if(!call||!functions.has(call.name)||!call.arguments||Object.getPrototypeOf(call.arguments)!==Object.prototype)throw new PlannerOutputError('Unknown or malformed native tool call','', 'native-tool-call');
  return {id:call.id,name:call.name,arguments:call.arguments};
 });
 const actions=normalized.filter(call=>call.name==='plan_action'||call.name.startsWith('finish_'));
 if(actions.length){
  if(normalized.length!==1)throw new PlannerOutputError('Final plan cannot be mixed with tool calls',JSON.stringify({calls:normalized.map(call=>call.name)}),'native-final-mixed');
  const selected=actions[0],binding=nativeFinalActionBinding(selected.name);
  if(binding&&Object.keys(binding).some(key=>Object.hasOwn(selected.arguments,key)))throw new PlannerOutputError('Final action cannot override its bound selectors','', 'native-tool-call');
  // Only the validated function arguments form the final action/answer. A
  // conversational preface neither overrides them nor becomes saved content.
  return {text:JSON.stringify({...binding,...selected.arguments})};
 }
 const text=normalized.length===1?JSON.stringify({action:'tool',query:normalized[0].name,body:JSON.stringify(normalized[0].arguments)}):JSON.stringify({action:'tool_batch',calls:normalized.map(call=>({tool:call.name,arguments:call.arguments}))});
 const assistantContent=output.assistantContent??output.text;
 if(typeof assistantContent!=='string'||assistantContent.length>32768)throw new PlannerOutputError('Invalid assistant tool context','', 'native-tool-call');
 return {text,...(assistantContent?{assistantContent}:{})};
}
// Prepared-file provider and adapter factory are app code, never model-supplied code.
export function createLfmTextRuntime({adapter,manifest,readFile,readAssets,backend='cpu',onProgress}:{adapter:Adapter;manifest:Manifest;readFile:(id:string)=>Promise<Blob>;readAssets:()=>TextRuntime['assets'];backend?:'cpu'|'webgpu'|'auto';onProgress?:(value:string)=>void}):TextRuntime&{unload:()=>Promise<void>}{
 const fixed=structuredClone(manifest);
 const supports=(engine:string|undefined,size:number)=>textContextOptions(engine).includes(size);
 const topContextSupported=supports(undefined,fixed.contextTokens)||fixed.models.some(m=>m.engine==='wllama-lfm3'&&m.contextTokens===fixed.contextTokens);
 if(!topContextSupported||!fixed.runtime.revision||!fixed.models.length||new Set(fixed.models.map(m=>m.id)).size!==fixed.models.length||fixed.models.some(m=>!m.id||!m.revision||!supports(m.engine,m.contextTokens)||m.maxReplyTokens!==undefined&&(!Number.isSafeInteger(m.maxReplyTokens)||m.maxReplyTokens<1||m.maxReplyTokens>m.contextTokens)||!m.file.name||!Number.isSafeInteger(m.file.bytes)||m.file.bytes<1)||!Number.isSafeInteger(adapter.maxReplyTokens)||adapter.maxReplyTokens<1||adapter.maxReplyTokens>262144)throw Error('Invalid LFM text runtime manifest');
 let epoch=0,busy=false,loadedExecutionBackend:RuntimeExecutionBackend|undefined,loadedRuntimeVariant:'standard'|'compatibility'|undefined,loadedGpuFallbackReason:RuntimeGpuFallbackReason|undefined;
 async function operation<T>(work:(check:()=>void)=>Promise<T>):Promise<T>{if(busy)throw Error('Model busy');busy=true;const own=epoch,check=()=>{if(own!==epoch)throw Error('Stopped');};try{const result=await work(check);check();return result;}finally{busy=false;}}
 function toolOptions(format:EngineGenerationFormat|undefined){
  if(!isNativePlanFormat(format))return {native:false,tools:undefined,options:{},structured:format&&format!=='prose'?format:undefined} as const;
  const tools=validateNativeTools(format.tools);
  if(!adapter.nativeToolCalls)throw Error('Native tool calls unsupported by this model runtime');
  return {native:true,tools,structured:undefined,options:{tools,...(format.skipThinking===true?{skipThinking:true}:{})}} as const;
 }
 function observedGenerationRoute(){
  const gpuObserved=adapter.info?.gpuLayerEvidence==='runtime-offload-log';
  return {
   executionBackend:loadedExecutionBackend,
   gpuFallbackReason:loadedGpuFallbackReason,
   runtimeObservedGpuLayers:gpuObserved?adapter.info?.actualGpuLayers??undefined:undefined,
   runtimeObservedGpuTotalLayers:gpuObserved?adapter.info?.totalModelLayers??undefined:undefined,
  };
 }
 const raw:TextRuntime={get plannerProtocol(){return adapter.nativeToolCalls?'native-tool-calls':'json';},get manifest(){const selected=fixed.models.find(m=>m.id===(adapter.loaded??''));return {...structuredClone(fixed),contextTokens:selected?.contextTokens??fixed.contextTokens,maxOutputTokens:selected?.maxReplyTokens??adapter.maxReplyTokens};},get loaded(){return adapter.loaded??'';},get assets(){return readAssets();},
  async load(id){const model=fixed.models.find(m=>m.id===id);if(!model)throw Error('Unknown LFM model');return operation(async check=>{
   // A resident model is already integrity-checked and pinned to this immutable
   // manifest. Avoid rereading and rehashing a multi-gigabyte OPFS file, then
   // tearing down the live GPU/CPU session on repeated turns.
   if(adapter.loaded===id){check();if(!adapter.supportsExactCount)throw Error('Exact pre-generation token count unavailable');return { ...(loadedExecutionBackend?{executionBackend:loadedExecutionBackend}:{}),...(loadedRuntimeVariant?{runtimeVariant:loadedRuntimeVariant}:{}),...(loadedGpuFallbackReason?{gpuFallbackReason:loadedGpuFallbackReason}:{}) };}
   const totalStarted=performance.now();let effectiveBackend:'cpu'|'webgpu',backendPreflighted=false,gpuFallbackReason:RuntimeGpuFallbackReason|undefined;
   let backendPreflightMs:number|undefined;
   async function preflight(target:'cpu'|'webgpu'){
    if(!adapter.preflightBackend)return false;
    const start=performance.now();
    try{await adapter.preflightBackend(target);return true;}
    finally{backendPreflightMs=(backendPreflightMs??0)+Math.max(0,performance.now()-start);}
   }
   if(backend==='auto'){
    try{backendPreflighted=await preflight('webgpu');effectiveBackend='webgpu';}
    catch(error){if((error as {code?:unknown}|null)?.code!=='webgpu_unavailable')throw error;effectiveBackend='cpu';gpuFallbackReason='webgpu-unavailable';(onProgress??adapter.onProgress)?.('WebGPU unavailable · Using CPU/WASM');backendPreflighted=await preflight('cpu');}
   }else{effectiveBackend=backend;backendPreflighted=await preflight(effectiveBackend);}
   check();const openStarted=performance.now();
   const file=await readFile(id);
   const fileOpenMs=Math.max(0,performance.now()-openStarted);
   check();if(file.size!==model.file.bytes)throw Error('Model integrity mismatch');await adapter.unload();loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;check();const immutableFile=typeof File!=='undefined'&&file instanceof File?file:new File([file],model.file.name);let rawMetrics:unknown;
   try{
    rawMetrics=await adapter.load(immutableFile,id,{backend:effectiveBackend,...(backendPreflighted?{preflighted:true}:{})});
    // A successful adapter/device request is not proof that this model uses
    // the GPU. When the pinned runtime explicitly logs zero layers offloaded,
    // stop treating the WebGPU route as viable and use the normal CPU fallback.
    // Missing or inconsistent logs remain unconfirmed; they are not guessed.
    if(effectiveBackend==='webgpu'&&adapter.info?.gpuLayerEvidence==='runtime-offload-log'&&adapter.info.actualGpuLayers===0){
     const error=Error('WebGPU offloaded no model layers');Object.assign(error,{code:'webgpu_no_layers_offloaded'});throw error;
    }
   }
   catch(error){
    const failure=error as {code?:unknown;cleanupUnconfirmed?:unknown}|null,code=failure?.code;
    if(backend!=='auto'||effectiveBackend!=='webgpu'||failure?.cleanupUnconfirmed===true||code!=='webgpu_unavailable'&&code!=='webgpu_load_failed'&&code!=='webgpu_no_layers_offloaded'){if(failure?.cleanupUnconfirmed!==true&&adapter.loaded){try{await adapter.unload();}catch{}}loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;loadedGpuFallbackReason=undefined;throw error;}
    check();await adapter.unload();loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;loadedGpuFallbackReason=undefined;check();effectiveBackend='cpu';gpuFallbackReason=code==='webgpu_no_layers_offloaded'?'webgpu-no-layers-offloaded':code==='webgpu_load_failed'?'webgpu-model-load-failed':'webgpu-unavailable';
    (onProgress??adapter.onProgress)?.(code==='webgpu_no_layers_offloaded'?'GPU cannot run model layers · Using CPU/WASM':code==='webgpu_load_failed'?'WebGPU load failed · Trying CPU/WASM':'WebGPU unavailable · Using CPU/WASM');
    try{backendPreflighted=await preflight('cpu');check();rawMetrics=await adapter.load(immutableFile,id,{backend:'cpu',...(backendPreflighted?{preflighted:true}:{})});}
    catch(cpuError){check();const combined=Error(`${code==='webgpu_no_layers_offloaded'?'GPU could not run model layers':code==='webgpu_load_failed'?'WebGPU model load failed':'WebGPU unavailable'} · CPU/WASM retry failed`);Object.assign(combined,{cause:cpuError,gpuFailure:error,code:'backend_fallback_failed',...(cpuError&&typeof cpuError==='object'&&(cpuError as {cleanupUnconfirmed?:unknown}).cleanupUnconfirmed===true?{cleanupUnconfirmed:true}:{})});throw combined;}
   }
   try{check();}catch(error){if(adapter.loaded){try{await adapter.unload();}catch{}}loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;loadedGpuFallbackReason=undefined;throw error;}if(!adapter.supportsExactCount){await adapter.unload();loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;loadedGpuFallbackReason=undefined;throw Error('Exact pre-generation token count unavailable');}
   const {verificationMs,runtimeLoadMs,verificationSource,fileHashMs}=safeRuntimeLoadMetrics(rawMetrics)??{};
   loadedExecutionBackend=observedExecutionBackend(effectiveBackend,adapter.info);
   loadedRuntimeVariant=typeof adapter.info?.workerResources?.compat==='boolean'?(adapter.info.workerResources.compat?'compatibility':'standard'):undefined;loadedGpuFallbackReason=gpuFallbackReason;
   return {fileOpenMs,...(backendPreflightMs!==undefined?{backendPreflightMs}:{}),
    ...(verificationSource?{verificationSource}:{}),...(fileHashMs!==undefined?{fileHashMs}:{}),
    ...(verificationMs!==undefined?{verificationMs}:{}), ...(runtimeLoadMs!==undefined?{runtimeLoadMs}:{}), totalLoadMs:Math.max(0,performance.now()-totalStarted),...(loadedExecutionBackend?{executionBackend:loadedExecutionBackend}:{}),...(loadedRuntimeVariant?{runtimeVariant:loadedRuntimeVariant}:{}),...(loadedGpuFallbackReason?{gpuFallbackReason:loadedGpuFallbackReason}:{}) };
  });},
  stop(){epoch++;adapter.abort();},
  count(messages,format){return operation(async check=>{const {native,options}=toolOptions(format);const tokens=await adapter.count(messages,{json:!native&&format!=='prose',...options});check();return {prompt_tokens:tokens};});},
  generate(messages,maxTokens=256,format?:EngineGenerationFormat,onPreview?:(text:string)=>void,onProgress?:(progress:RuntimeGenerationProgress)=>void){return operation(async check=>{const selected=fixed.models.find(m=>m.id===(adapter.loaded??''));if(!Number.isSafeInteger(maxTokens)||maxTokens<1||maxTokens>(selected?.maxReplyTokens??adapter.maxReplyTokens))throw Error('Output budget exceeded');const {native,tools,options,structured}=toolOptions(format);const grammar=structured?createStructuredGrammar(structured):null,jsonSchema=structured?createStructuredSchema(structured):undefined;const output=await adapter.generate(messages,{json:!native&&format!=='prose',maxTokens,...(onPreview?{onAnswerPreview:(text:string)=>{check();onPreview(text);}}:{}),...(onProgress?{onGenerationProgress:(value:unknown)=>{check();const progress=safeRuntimeGenerationProgress(value);if(progress)onProgress(progress.runtimeMetrics?{...progress,runtimeMetrics:{...progress.runtimeMetrics,...observedGenerationRoute()}}:progress);}}:{}),...(jsonSchema?{jsonSchema}:{}),...options});check();const {text,assistantContent}=native?normalizeNativeCompletion(output,tools):{text:output.text,assistantContent:undefined};if(grammar){const state=grammar.advance(grammar.initial,new TextEncoder().encode(text));if(!state||!grammar.complete(state))throw new PlannerOutputError('Invalid model JSON - structured output rejected',text.slice(0,8192),'structured:incomplete');}
   // The shared inference boundary filters these optional numeric metrics. Do
   // not forward the adapter's raw usage/timings objects into app receipts.
   // These are native server timing fields, not estimates from first content.
   // inputTokens includes cache hits; prompt_n counts only newly evaluated tokens.
   // runtimeThreads is wllama's reported pool size, not measured CPU utilization.
   return {text,...(output.finishReason?{finishReason:output.finishReason}:{}),...(assistantContent?{assistantContent}:{}),outputTokens:output.outputTokens,metrics:{visibleTextTtftMs:output.firstContentMs??undefined,generationMs:output.totalMs,generationTokensPerSecond:output.tokensPerSecond??undefined,runtimePrefillMs:output.timings?.prompt_ms,runtimeDecodeMs:output.timings?.predicted_ms,runtimeDecodeTokensPerSecond:output.timings?.predicted_per_second,runtimePromptTokens:output.inputTokens??undefined,runtimeCachedTokens:output.timings?.cache_n,runtimeEvaluatedTokens:output.timings?.prompt_n,runtimePromptCacheMode:output.promptCacheMode,requestedThreads:adapter.info?.requestedThreads,runtimeThreads:adapter.info?.activeThreads,requestedBatchTokens:adapter.info?.requestedBatchTokens,requestedMicroBatchTokens:adapter.info?.requestedMicroBatchTokens,requestedCheckpointLimit:adapter.info?.requestedCheckpointLimit,requestedCheckpointMinTokens:adapter.info?.requestedCheckpointMinTokens,...observedGenerationRoute()}};
  });},
 };
 const inference=createTextInference(()=>raw);
 return {...inference,get manifest(){return raw.manifest;},get plannerProtocol(){return adapter.nativeToolCalls?'native-tool-calls':'json';},get loaded(){return raw.loaded;},get assets(){return readAssets();},async unload(){if(busy)throw Error('Model busy');inference.stop();return operation(async check=>{await adapter.unload();loadedExecutionBackend=undefined;loadedRuntimeVariant=undefined;loadedGpuFallbackReason=undefined;check();});}};
}
