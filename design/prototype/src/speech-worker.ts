import languages from './speech-languages.json';
/// <reference lib="webworker" />
import {pipeline,env} from '@huggingface/transformers';
import wasmURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm?url';
import mjsURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.mjs?url';
import {configureLocalTransformerRuntime} from './transformers-runtime';
import {speechReady,speechRuntimeResponse} from './speech-assets';
import {getSpeechManifest} from './speech-models';
import {customSpeechRuntimeResponse,speechModelDescriptor,readCustomSpeechRawFile} from './custom-speech-assets';
import type {CustomSpeechModel} from './model-registry-contract.ts';
const networkFetch=typeof globalThis.fetch==='function'?globalThis.fetch.bind(globalThis):undefined;
const runtimeURLs=new Set([wasmURL,mjsURL].map(url=>new URL(url,location.href).href));
if(networkFetch){globalThis.fetch=(input,options)=>{
 const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url,location.href).href;
 return runtimeURLs.has(url)?networkFetch(input,options):Promise.reject(Error('Network disabled for speech inference'));
};}
env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath='/asr-model/';
env.useBrowserCache=false;env.useFSCache=false;env.useCustomCache=true;
let activeCustomModels:CustomSpeechModel[]=[];
env.customCache={match:async(path:any)=>{const value=String(path);if(value.includes('/asr-model/local-speech-'))return customSpeechRuntimeResponse(value,activeCustomModels,(file,model)=>readCustomSpeechRawFile(model,file,new AbortController().signal));return speechRuntimeResponse(value);},put:async()=>{throw Error('Use explicit speech preparation');}};
configureLocalTransformerRuntime(env,wasmURL,mjsURL);
let transcriber:any=null,transcriberModel='',busy=false;
self.onmessage=async({data})=>{
 if(!data||typeof data!=='object')return;
 if(busy){self.postMessage({id:data.id,error:'Speech model busy'});return;}busy=true;
 const progress=(text:string)=>self.postMessage({id:data.id,progress:text});
 try{let value:any;const custom=data.custom?data.custom as CustomSpeechModel:undefined,model=custom?speechModelDescriptor(custom).id:String(data.model||'whisper-tiny');activeCustomModels=custom?[custom]:[];
  if(data.type==='transcribe'){
   if(!languages.includes(data.language))throw Error('Audio language required');
   if(!(data.samples instanceof Float32Array)||!data.samples.length||data.samples.length>16000*120)throw Error('Audio length invalid · maximum 2 minutes');
   if(!await speechReady(custom??model))throw Error('Speech model not prepared');
   if(transcriberModel!==model){const old=transcriber;transcriber=null;transcriberModel='';await old?.dispose();}
   if(!transcriber){progress('Loading speech model');transcriber=await pipeline('automatic-speech-recognition',model,{device:'wasm',dtype:'q8',local_files_only:true,...(!custom?{revision:getSpeechManifest(model)!.revision}:{})});transcriberModel=model;}
   progress('Transcribing');value=await transcriber(data.samples,{return_timestamps:true,chunk_length_s:30,stride_length_s:5,task:'transcribe',language:data.language,max_new_tokens:256});
  }else throw Error('Speech action unavailable');
  self.postMessage({id:data.id,value});
 }catch(e){
  const message=e instanceof Error&&e.message?e.message:typeof e==='string'&&e?e:'Speech transcription failed';
  self.postMessage({id:data.id,error:message});
 }finally{busy=false;}
};
