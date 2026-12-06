import {safeRuntimeGenerationProgress,safeRuntimeLoadMetrics,safeRuntimeMetrics} from './runtime-metrics-contract.ts';
import type {EngineGenerationFormat,GenerationResult,TextEngine,TextRuntime} from './text-inference-contract.ts';
// Local inference only. This port has no preparation, network, knowledge or write API.
import type {RuntimeLoadMetrics} from './runtime-metrics-contract.ts';
export function checkTextStorageStatus(assets:TextRuntime['assets'],model:string){if(assets[model]?.statusError)throw Error('Model files unavailable · Check status in Settings');}
const MAX_COUNT_MEMO_ENTRIES=8,MAX_COUNT_MEMO_CHARS=262144;
export function createTextInference(read:()=>TextRuntime):TextRuntime{
 let epoch=0;let countMemo:{identity:string;epoch:number;key:string;tokens:number}[]=[];
 // Full execution identity invalidates in-flight work and the exact-count memo.
 function identity(p:TextRuntime){return JSON.stringify([p.loaded,p.manifest.models.find(model=>model.id===p.loaded),p.manifest.runtime,p.manifest.contextTokens,p.manifest.maxOutputTokens]);}
 function snapshot(){const p=read();if(!p.loaded)throw Error('Model not loaded');return {p,identity:identity(p),epoch};}
 function check(s:ReturnType<typeof snapshot>){if(s.epoch!==epoch)throw Error('Stopped');if(identity(read())!==s.identity)throw Error('Model changed · retry');}
 // A small bounded LRU, never persisted. Exact count and generation inputs survive
 // intervening compaction/context counts without retaining an unbounded prompt cache.
 async function countSnapshot(s:ReturnType<typeof snapshot>,messages:any[],format?:EngineGenerationFormat){
  check(s);const key=JSON.stringify([messages,format??null]);
  const memoIndex=countMemo.findIndex(item=>item.identity===s.identity&&item.epoch===s.epoch&&item.key===key);
  if(memoIndex>=0){const [memo]=countMemo.splice(memoIndex,1);countMemo.push(memo);return {prompt_tokens:memo.tokens};}
  const result=await s.p.count(messages,format);check(s);
  if(!result||!Number.isSafeInteger(result.prompt_tokens)||result.prompt_tokens<0)throw Error('Invalid token count');
  if(key.length<=MAX_COUNT_MEMO_CHARS){countMemo.push({identity:s.identity,epoch:s.epoch,key,tokens:result.prompt_tokens});while(countMemo.length>MAX_COUNT_MEMO_ENTRIES||countMemo.reduce((size,item)=>size+item.key.length,0)>MAX_COUNT_MEMO_CHARS)countMemo.shift();}
  return {prompt_tokens:result.prompt_tokens};
 }
 function pin():TextRuntime{
  const s=snapshot(),manifest=structuredClone(s.p.manifest);
  const bound:TextRuntime={
   manifest,loaded:s.p.loaded,plannerProtocol:s.p.plannerProtocol,get assets(){return read().assets;},pin:()=>bound,
   async load(){throw Error('Pinned inference cannot load a model');},stop:()=>api.stop(),
   async count(messages,format){check(s);const result=await api.count(messages,format);check(s);return result;},
   async generate(messages,maxTokens,format,onPreview,onProgress){check(s);const result=await api.generate(messages,maxTokens,format,onPreview,onProgress);check(s);return result;},
  };return bound;
 }
 const api:TextRuntime={
  pin, get plannerProtocol(){return read().plannerProtocol;},
  get manifest(){return read().manifest;},get loaded(){return read().loaded;},get assets(){return read().assets;},
  async load(model,options){const p=read();checkTextStorageStatus(p.assets,model);if(!p.assets[model]?.filesPresent)throw Error('Model not prepared · Settings');epoch++;countMemo=[];return safeRuntimeLoadMetrics(await p.load(model,options));},
  stop(){epoch++;countMemo=[];read().stop();},
  async count(messages,format){return countSnapshot(snapshot(),structuredClone(messages),format);},
  async generate(messages,maxTokens=256,format,onPreview,onProgress){
   if(!Number.isSafeInteger(maxTokens)||maxTokens<1)throw Error('Invalid output budget');
   const s=snapshot(),input=structuredClone(messages),context=s.p.manifest.contextTokens;
   if(!Number.isSafeInteger(context)||context<1)throw Error('Invalid context limit');
   const count=await countSnapshot(s,input,format);check(s);
   if(count.prompt_tokens+maxTokens>context)throw Error('Input exceeds context limit');
   const result=await s.p.generate(input,maxTokens,format,onPreview?text=>{check(s);onPreview(text);}:undefined,onProgress?value=>{check(s);const progress=safeRuntimeGenerationProgress(value);if(progress)onProgress(progress);}:undefined);check(s);
   if(result?.stopped)throw Error('Stopped');if(!result||typeof result.text!=='string')throw Error('Invalid generation result');
   const finishReason=result.finishReason;
   const outputTokens=result.outputTokens;
   if(finishReason!==undefined&&typeof finishReason!=='string')throw Error('Invalid generation result');
   if(outputTokens!==undefined&&(!Number.isSafeInteger(outputTokens)||outputTokens<0))throw Error('Invalid generation result');
   const metrics=safeRuntimeMetrics(result.metrics);
   const assistantContent=result.assistantContent;
   if(assistantContent!==undefined&&(typeof assistantContent!=='string'||assistantContent.length>32768))throw Error('Invalid assistant tool content');
   return {text:result.text,...(finishReason?{finishReason}:{}),...(outputTokens!==undefined?{outputTokens}:{}),...(metrics?{metrics}:{}),...(assistantContent?{assistantContent}:{})};
  },
 };return api;
}
