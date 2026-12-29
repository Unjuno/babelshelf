import {LFM3_REUSE_LIMIT} from './local-engines.js';
import {createNativeAnswerPreview} from './native-answer-preview.js';
import {hashLocalModel,localTextContextOptions} from './local-models.js';
import {inferenceThreadCount} from './inference-threads.js';
import {requestHighPerformanceAdapter} from './webgpu-preflight.js';
// Transport bound, not the agent's execution budget; activity receipts impose
// the actual lower per-turn budget before any proposed batch is executed.
export const MAX_NATIVE_TOOL_CALLS=128;
// Includes the selected (up to 64) tool catalog plus scoped final-action functions.
// This transport bound does not expand the configured or per-turn tool budget.
export const MAX_NATIVE_TOOL_DEFINITIONS=96;
function checkStreamRepetition(value,added,messages,controller){
 // Stop a degenerate decode before it burns the remaining token budget.
 // Check only the appended span plus its boundary; allow exact supplied literals.
 const span=value.slice(-added.length-512),match=/([^\s])\1{255}/u.exec(span);
 if(match&&!messages.some(message=>message.content.includes(match[0]))){const error=Error('Model generated repeated text · retry');error.code='repeated_output';controller.abort();throw error;}
}
function observedRuntimeLogger(logger,onGpuLayers,onLoadProgress=()=>{}){
 const target=logger??console;
 return new Proxy(target,{get(object,key){const value=Reflect.get(object,key,object);if(typeof value!=='function')return value;return (...args)=>{if(['log','debug','info','warn'].includes(key))for(const arg of args){if(typeof arg!=='string')continue;const match=/\bload_tensors:\s+offloaded\s+(\d+)\s*\/\s*(\d+)\s+layers\s+to\s+GPU\b/i.exec(arg);if(match){const loaded=Number(match[1]),total=Number(match[2]);if(Number.isSafeInteger(loaded)&&Number.isSafeInteger(total)&&total>0&&loaded<=total){onGpuLayers(loaded,total);onLoadProgress(loaded,total);}}}return value.apply(object,args);};}});
}
// Pinned Wllama exact-count accepts string content. Its llama.cpp parser does
// not carry deferred-tool fields into the template; reveal schemas in the app.
function validMessageContent(message){return typeof message.content==='string'&&message.content.length<=262144;}
function validNativeTools(tools,architecture){return architecture==='lfm3'&&Array.isArray(tools)&&tools.length>0&&tools.length<=MAX_NATIVE_TOOL_DEFINITIONS&&new Set(tools.map(tool=>tool?.function?.name)).size===tools.length&&tools.every(tool=>tool?.type==='function'&&!Object.hasOwn(tool,'defer_loading')&&typeof tool.function?.name==='string'&&tool.function.parameters&&typeof tool.function.parameters==='object'&&!Array.isArray(tool.function.parameters));}
function validChatMessages(messages,architecture){return Array.isArray(messages)&&messages.length>0&&messages.length<=512&&messages.every(message=>{if(!message||typeof message!=='object'||!['system','user','assistant','tool'].includes(message.role)||!validMessageContent(message,architecture))return false;if(message.role==='tool'&&(typeof message.tool_call_id!=='string'||!message.tool_call_id||message.tool_call_id.length>256))return false;if(message.tool_calls!==undefined){if(message.role!=='assistant'||!Array.isArray(message.tool_calls)||!message.tool_calls.length||message.tool_calls.length>MAX_NATIVE_TOOL_CALLS)return false;for(const call of message.tool_calls){if(!call||call.type!=='function'||typeof call.id!=='string'||!call.id||call.id.length>256||!call.function||typeof call.function.name!=='string'||call.function.name.length>128||!call.function.arguments||typeof call.function.arguments!=='object'||Array.isArray(call.function.arguments))return false;}}return true;});}
// App-owned prepared-file adapter. Never uses URL/HF download methods.
export class PreparedGgufAdapter {
 constructor({Wllama,paths,compat,models,architecture,clock=()=>performance.now(),logger=console,maxReplyTokens=256,reusePrompt=false,onProgress=()=>{},isVerifiedFile=()=>false,onFileVerified=()=>{}}){if(!['lfm2','lfm3','qwen3'].includes(architecture))throw Error('Unsupported GGUF adapter architecture');if(typeof reusePrompt!=='boolean'||reusePrompt&&!['lfm2','lfm3'].includes(architecture))throw Error('Unsupported prompt reuse policy');if(!paths?.default||!compat?.wasm||!compat?.worker)throw Error('Local runtime assets required');if(typeof isVerifiedFile!=='function'||typeof onFileVerified!=='function')throw Error('Invalid prepared model verification cache');const outputCeiling=262144;if(!Number.isSafeInteger(maxReplyTokens)||maxReplyTokens<1||maxReplyTokens>outputCeiling)throw Error('Invalid output budget');Object.defineProperty(this,'architecture',{value:architecture});Object.defineProperty(this,'maxReplyTokens',{value:maxReplyTokens});Object.defineProperty(this,'reusePrompt',{value:reusePrompt});this.promptCheckpoint='cold';this.promptCacheEnabled=false;this.onProgress=onProgress;this.isVerifiedFile=isVerifiedFile;this.onFileVerified=onFileVerified;this.Wllama=Wllama;this.paths=paths;this.compat=compat;this.models=models;this.clock=clock;this.logger=logger;this.runtime=null;this.busy=false;this.epoch=0;this.verifiedFiles=new WeakMap();this.preflightController=null;}
 // Native LFM3 tool turns use the checkpoint's reasoning mode. Keep current-turn
 // reasoning in transient assistant history only; never stream it as an answer.
 templateOptions(nativeTools=false){return this.architecture==='lfm3'?{chat_template_kwargs:{enable_thinking:nativeTools,preserve_thinking:false}}:this.architecture==='qwen3'?{chat_template_kwargs:{enable_thinking:false}}:{};}
 samplingOptions(){return this.architecture==='lfm3'?{temperature:0.1,top_k:50,repeat_penalty:1.1}:{temperature:0};}
 async preflightBackend(backend,signal){if(!['cpu','webgpu'].includes(backend))throw Error('Select explicit backend');if(this.architecture==='qwen3'&&backend!=='cpu')throw Error('Qwen3 adapter is CPU only');if(backend==='webgpu'){signal?.throwIfAborted();const controller=new AbortController();this.preflightController=controller;const stop=()=>controller.abort();signal?.addEventListener('abort',stop,{once:true});try{await requestHighPerformanceAdapter(globalThis.navigator?.gpu,{signal:controller.signal});}finally{signal?.removeEventListener('abort',stop);if(this.preflightController===controller)this.preflightController=null;}}}
 async load(file,id,{backend,signal,preflighted=false}={}){
  if(this.busy||this.runtime)throw Error('Unload model first');const model=this.models.find(m=>m.id===id);if(!model)throw Error('Unknown GGUF model');this.busy=true;const loadStart=this.clock(),epoch=this.epoch,check=()=>{signal?.throwIfAborted();if(epoch!==this.epoch)throw Error('Stopped');};let runtime;
  try{check();if(preflighted!==true)await this.preflightBackend(backend,signal);check();this.promptCheckpoint='cold';const maxContext=model.localModel?.inspection?.contextLength??model.contextTokens;if(!localTextContextOptions(maxContext,model.engine).includes(model.contextTokens))throw Error('Unsupported model context window');
    // Full SWA storage enables the measured LFM3 checkpoint-reuse path, but scales with the configured context instead of its 256-token SWA window. Keep the verified 8K optimization; use bounded SWA storage for larger contexts without lowering the selected context.
    this.promptCacheEnabled=this.reusePrompt&&(this.architecture!=='lfm3'||model.contextTokens<=LFM3_REUSE_LIMIT);
    let verificationStarted=false,lastPercent=-1;const progress=(bytes,total)=>{if(!verificationStarted){verificationStarted=true;this.onProgress('Verifying model');}const percent=Math.floor(bytes/total*100);if(percent!==lastPercent){lastPercent=percent;this.onProgress(`Verifying model · ${percent}%`);}};if(file.size!==model.file.bytes)throw Error('Model integrity mismatch');
   // File/Blob contents are immutable snapshots. Reuse a successful digest only
   // for the exact same File object and expected pin; a new snapshot is hashed.
   const cached=typeof File!=='undefined'&&file instanceof File?this.verifiedFiles.get(file):undefined;
   const verificationSource=cached===model.file.sha256?'snapshot':await this.isVerifiedFile(file,model)===true?'reader':'digest';
   check();
   let fileHashMs;
   if(verificationSource==='digest'){
    const hashStart=this.clock();
    if(await hashLocalModel(file,{signal,progress})!==model.file.sha256)throw Error('Model integrity mismatch');
    fileHashMs=Math.max(0,this.clock()-hashStart);
    check();
    if(typeof File!=='undefined'&&file instanceof File)this.verifiedFiles.set(file,model.file.sha256);
    try{await this.onFileVerified(file,model);}catch{/* A cache write cannot invalidate a successful cryptographic verification. */}
   }
   check();
   let gpuLayerObservation=null,loadingModel=false;const logger=observedRuntimeLogger(this.logger,(loaded,total)=>{gpuLayerObservation={loaded,total};},(loaded,total)=>{if(loadingModel)this.onProgress(`Loading model · GPU layers ${loaded}/${total}`);});
   runtime=new this.Wllama(this.paths,{logger});runtime.setCompat(this.compat);this.runtime=runtime;const start=this.clock();
   const requestedThreads=inferenceThreadCount(),batchOptions={n_batch:128,n_ubatch:128};
   const checkpoints=this.architecture==='lfm3'?{n_ctx_checkpoints:8,checkpoint_min_step:512,swa_full:this.promptCacheEnabled}:undefined;
   this.onProgress('Loading model');loadingModel=true;try{await runtime.loadModel([file],{n_ctx:model.contextTokens,n_threads:requestedThreads,n_gpu_layers:backend==='cpu'?0:99999,n_parallel:1,...batchOptions,cache_idle_slots:false,n_cache_reuse:0,...checkpoints,warmup:false,seed:0,...(this.architecture==='qwen3'?{reasoning:false,cache_type_k:'q8_0',cache_type_v:'q8_0'}:{})});}catch(cause){if(backend==='webgpu'){const error=Error('WebGPU model load failed');error.code='webgpu_load_failed';error.cause=cause;throw error;}throw cause;}finally{loadingModel=false;}check();
   const template=runtime.getChatTemplate();if(typeof template!=='string'||!template.trim())throw Error('GGUF chat template missing');const context=runtime.getLoadedContextInfo();if(context.metadata?.['general.architecture']!==this.architecture)throw Error('Unexpected GGUF architecture');if(context.n_ctx!==model.contextTokens)throw Error('Runtime context does not match selected model context');
   this.loaded=id;this.info={model:id,backend,actualGpuLayers:gpuLayerObservation?.loaded??null,totalModelLayers:gpuLayerObservation?.total??null,gpuLayerEvidence:gpuLayerObservation?'runtime-offload-log':backend==='cpu'?'cpu-route-requested':'unobserved',requestedThreads,requestedBatchTokens:batchOptions.n_batch,requestedMicroBatchTokens:batchOptions.n_ubatch,...(checkpoints?{requestedCheckpointLimit:checkpoints.n_ctx_checkpoints,requestedCheckpointMinTokens:checkpoints.checkpoint_min_step}:{}),activeThreads:runtime.useMultiThread===true?runtime.nbThreads:1,loadMs:this.clock()-loadStart,runtimeLoadMs:this.clock()-start,verificationMs:start-loadStart,verificationSource,...(fileHashMs!==undefined?{fileHashMs}:{}),context,template,workerResources:{compat:runtime.getWorkerResources().compat,wasmPath:runtime.getWorkerResources().wasmPath},runtimeVersion:this.Wllama.getLibllamaVersion()};return this.info;
  }catch(error){let cleanupUnconfirmed=false;try{await runtime?.exit();}catch{cleanupUnconfirmed=true;}this.runtime=cleanupUnconfirmed?runtime:null;this.loaded=null;this.info=null;if(signal?.aborted||epoch!==this.epoch)throw Error('Stopped');if(cleanupUnconfirmed){const failure=Error(backend==='webgpu'?'WebGPU runtime cleanup failed':'Runtime cleanup failed');failure.cleanupUnconfirmed=true;failure.code=backend==='webgpu'?'webgpu_load_failed':'runtime_cleanup_failed';failure.cause=error;throw failure;}throw error;}finally{this.busy=false;}
 }
 get promptCacheReady(){return this.promptCheckpoint==='ready';}
 get supportsExactCount(){return typeof this.runtime?.countChatTokens==='function';}
  async count(messages,{signal,json=true,tools,skipThinking=false}={}){
  if(this.busy||!this.runtime||!this.loaded)throw Error('Model not ready');
  if(!validChatMessages(messages,this.architecture))throw Error('Invalid messages');if(tools!==undefined&&!validNativeTools(tools,this.architecture))throw Error('Invalid native tools');if(tools&&json)throw Error('Native tools cannot use constrained JSON mode');
  if(typeof this.runtime.countChatTokens!=='function')throw Error('Exact pre-generation token count unavailable');
  const epoch=this.epoch,check=()=>{if(signal?.aborted||epoch!==this.epoch)throw Error('Stopped');};check();this.busy=true;
  try{this.onProgress('Counting tokens');const count=await this.runtime.countChatTokens({messages,...this.templateOptions(!!tools&&!skipThinking),...(tools?{tools,tool_choice:'required'}:{}),...(json?{response_format:{type:'json_object'}}:{})});check();if(!Number.isSafeInteger(count)||count<0)throw Error('Invalid prompt token count');return count;}finally{this.busy=false;}
 }
 async generate(messages,{signal,maxTokens=256,onContent=()=>{},onAnswerPreview=()=>{},onGenerationProgress=()=>{},json=true,jsonSchema,tools,skipThinking=false}={}){
  if(this.busy||!this.runtime||!this.loaded)throw Error('Model not ready');if(!Number.isInteger(maxTokens)||maxTokens<1||maxTokens>this.maxReplyTokens)throw Error('Output budget exceeded');if(!validChatMessages(messages,this.architecture))throw Error('Invalid messages');if(tools!==undefined&&!validNativeTools(tools,this.architecture))throw Error('Invalid native tools');if(tools&&json)throw Error('Native tools cannot use constrained JSON mode');
  signal?.throwIfAborted();this.busy=true;const runtime=this.runtime,epoch=this.epoch,controller=new AbortController();this.controller=controller;const stop=()=>controller.abort();signal?.addEventListener('abort',stop,{once:true});const check=()=>{if(signal?.aborted||controller.signal.aborted||epoch!==this.epoch)throw Error('Stopped');};const start=this.clock();let firstContent=null,firstAnswerPreview=null,text='',reasoning='',usage=null,timings=null,finishReason=null;
  // Only a completed operation in this same runtime may seed reuse. Native
  // token-prefix/checkpoint validation owns compatibility; never cache answers.
  const cachePrompt=this.promptCacheEnabled&&this.promptCacheReady;
  // Requesting reuse is separate from the number of tokens the runtime accepts.
  const promptCacheMode=!this.reusePrompt?'disabled':!this.promptCacheEnabled?'context-window':cachePrompt?'requested':this.promptCheckpoint;
  this.promptCheckpoint='invalidated';
  try{check();this.onProgress('Generating');const stream=await runtime.createChatCompletion({messages,...this.templateOptions(!!tools&&!skipThinking),...(tools?{tools,tool_choice:'required'}:{}),max_tokens:maxTokens,...this.samplingOptions(),seed:0,cache_prompt:cachePrompt,stream:true,...(this.architecture==='lfm3'?{return_progress:true,timings_per_token:true}:{}),return_tokens:true,...(json?{response_format:{type:'json_object'}}:{}),...(jsonSchema?{json_schema:jsonSchema}:{}),abortSignal:controller.signal});
   const calls=new Map(),nextAnswerPreview=createNativeAnswerPreview();let lastAnswerPreview='',lastPhase='',lastProgressAt=start,lastPromptProcessed=-1,lastReportedMetrics='';
   for await(const chunk of stream){
    check();const choice=chunk.choices?.[0],delta=choice?.delta,content=delta?.content;
    const promptProgress=chunk.prompt_progress;
    if(promptProgress&&Number.isSafeInteger(promptProgress.total)&&promptProgress.total>0&&Number.isSafeInteger(promptProgress.processed)&&promptProgress.processed>=0&&promptProgress.processed<=promptProgress.total&&promptProgress.processed>lastPromptProcessed){
     lastPromptProcessed=promptProgress.processed;this.onProgress(`Processing input · ${promptProgress.processed}/${promptProgress.total} tokens · ${Math.floor(100*promptProgress.processed/promptProgress.total)}%`);onGenerationProgress({promptProcessedTokens:promptProgress.processed,promptTotalTokens:promptProgress.total});
    }
    if(typeof delta?.reasoning_content==='string'){
     reasoning+=delta.reasoning_content;
     checkStreamRepetition(reasoning,delta.reasoning_content,messages,controller);
     if(reasoning.length>32768)throw Error('Assistant reasoning exceeded transient context bound');
    }
    if(typeof choice?.finish_reason==='string'&&choice.finish_reason.length<=64)finishReason=choice.finish_reason;
    if(typeof content==='string'&&content.length){
     if(firstContent===null&&content.trim())firstContent=this.clock();
     text+=content;checkStreamRepetition(text,content,messages,controller);onContent(content);
    }
    let toolCallsChanged=false;
    if(Array.isArray(delta?.tool_calls))for(const part of delta.tool_calls){
     toolCallsChanged=true;
     const index=part?.index;
     if(!Number.isSafeInteger(index)||index<0||index>=MAX_NATIVE_TOOL_CALLS)throw Error('Invalid native tool-call stream');
     let call=calls.get(index);
     if(!call){call={id:'',name:'',arguments:''};calls.set(index,call);}
     if(part.id!==undefined){
      if(typeof part.id!=='string'||part.id.length>256)throw Error('Invalid native tool-call ID');
      call.id=part.id;
     }
     const fn=part.function;
     if(fn?.name!==undefined){
      if(typeof fn.name!=='string'||call.name.length+fn.name.length>128)throw Error('Invalid native tool name');
      call.name+=fn.name;
     }
     if(fn?.arguments!==undefined){
      if(typeof fn.arguments!=='string'||call.arguments.length+fn.arguments.length>32768)throw Error('Invalid native tool arguments');
      call.arguments+=fn.arguments;checkStreamRepetition(call.arguments,fn.arguments,messages,controller);
     }
    }
    const preview=tools||calls.size?(toolCallsChanged?nextAnswerPreview(calls):lastAnswerPreview):json?'':text;
    // Report actual received work, never private reasoning or tool arguments.
    // These events also renew the worker's inactivity deadline; no timer fakes progress.
    const phase=preview||content?'Generating answer':delta?.tool_calls?.length?'Selecting action':delta?.reasoning_content?'Thinking':'';
    if(phase&&(phase!==lastPhase||this.clock()-lastProgressAt>=1000)){this.onProgress(phase);lastPhase=phase;lastProgressAt=this.clock();}
    if(preview!==lastAnswerPreview){if(firstAnswerPreview===null&&preview.trim())firstAnswerPreview=this.clock();lastAnswerPreview=preview;onAnswerPreview(preview);}
    if(chunk.usage)usage=chunk.usage;
    if(chunk.timings)timings=chunk.timings;
    const runtimeMetrics={};
    const reportedPromptTokens=usage?.prompt_tokens??(Number.isSafeInteger(timings?.prompt_n)&&Number.isSafeInteger(timings?.cache_n)?timings.prompt_n+timings.cache_n:undefined);
    if(Number.isSafeInteger(reportedPromptTokens)&&reportedPromptTokens>=0)runtimeMetrics.runtimePromptTokens=reportedPromptTokens;
    if(Number.isSafeInteger(usage?.completion_tokens)&&usage.completion_tokens>=0)runtimeMetrics.outputTokens=usage.completion_tokens;
    else if(Number.isSafeInteger(timings?.predicted_n)&&timings.predicted_n>=0)runtimeMetrics.outputTokens=timings.predicted_n;
    if(Number.isSafeInteger(timings?.prompt_n)&&timings.prompt_n>=0)runtimeMetrics.runtimeEvaluatedTokens=timings.prompt_n;
    if(Number.isSafeInteger(timings?.cache_n)&&timings.cache_n>=0)runtimeMetrics.runtimeCachedTokens=timings.cache_n;
    for(const [source,target] of [['prompt_ms','runtimePrefillMs'],['predicted_ms','runtimeDecodeMs'],['predicted_per_second','runtimeDecodeTokensPerSecond']])if(typeof timings?.[source]==='number'&&Number.isFinite(timings[source])&&timings[source]>=0)runtimeMetrics[target]=timings[source];
    if(Object.keys(runtimeMetrics).length){const snapshot=JSON.stringify(runtimeMetrics);if(snapshot!==lastReportedMetrics){lastReportedMetrics=snapshot;onGenerationProgress({runtimeMetrics:{...runtimeMetrics,runtimePromptCacheMode:promptCacheMode}});}}
   }
  check();this.promptCheckpoint=this.promptCacheEnabled?'ready':'cold';const totalMs=this.clock()-start;const inputTokens=usage?.prompt_tokens??(Number.isSafeInteger(timings?.prompt_n)&&Number.isSafeInteger(timings?.cache_n)?timings.prompt_n+timings.cache_n:timings?.prompt_n??null),outputTokens=usage?.completion_tokens??timings?.predicted_n??null;const toolCalls=[...calls.entries()].sort((a,b)=>a[0]-b[0]).map(([,call])=>{if(!call.name||!call.arguments)throw Error('Incomplete native tool call');let args;try{args=JSON.parse(call.arguments);}catch{throw Error('Invalid native tool arguments');}if(!args||typeof args!=='object'||Array.isArray(args)||Object.getPrototypeOf(args)!==Object.prototype)throw Error('Native tool arguments must be an object');return {id:call.id,name:call.name,arguments:args};});const firstVisible=toolCalls.length?firstAnswerPreview:firstContent;return {text,promptCacheMode,...(finishReason?{finishReason}:{}), ...(toolCalls.length?{toolCalls,...(reasoning?{assistantContent:'<think>'+reasoning+'</think>'+text}:{})}:{}),firstContentMs:firstVisible===null?null:firstVisible-start,totalMs,inputTokens,outputTokens,tokenCountSource:usage?'usage':timings?'runtime-timings':null,usage,timings,tokensPerSecond:outputTokens!==null&&totalMs>0?outputTokens/(totalMs/1000):null};
  }catch(error){this.promptCheckpoint='invalidated';const stopped=signal?.aborted||epoch!==this.epoch||controller.signal.aborted&&error?.code!=='repeated_output';controller.abort();if(stopped)throw Error('Stopped');throw error;}finally{signal?.removeEventListener('abort',stop);if(this.controller===controller)this.controller=null;this.busy=false;}
 }
 abort(){this.epoch++;this.promptCheckpoint='invalidated';this.controller?.abort();this.preflightController?.abort();}
 async unload(){
  if(this.busy)throw Error('Stop active operation first');
  this.busy=true;this.promptCheckpoint='cold';this.loaded=null;this.info=null;
  // Keep ownership until exit succeeds. Otherwise a failed or pending GPU
  // teardown could be followed by a second allocation in the same adapter.
  const runtime=this.runtime;
  try{if(runtime)await runtime.exit();this.runtime=null;}
  finally{this.busy=false;}
 }
}
export class LfmAdapter extends PreparedGgufAdapter {
 constructor(options){super({...options,architecture:'lfm2'});}
}
// Reuse is opt-in. The pinned native runtime checks exact token prefixes and
// restores recurrent/SWA checkpoints; changed or missing state is recomputed.
export class Lfm3Adapter extends PreparedGgufAdapter {
 constructor(options){super({...options,architecture:'lfm3'});Object.defineProperty(this,'nativeToolCalls',{value:true});}
}
