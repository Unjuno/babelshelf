/// <reference lib="webworker" />
import {AutoModel,AutoTokenizer,env} from '@huggingface/transformers';
import {configureLocalTransformerRuntime} from './transformers-runtime.ts';
import {createPinnedAssetStore} from './pinned-text-assets.ts';
import {validateSemanticEmbeddingConfig,type SemanticEmbeddingManifest} from './semantic-embedding-manifest.ts';
import {withTensorResources} from './tensor-resources.ts';

type Store=Pick<ReturnType<typeof createPinnedAssetStore>,'status'|'read'|'prepare'>;
type WorkerMessage={id?:unknown;cmd?:unknown;args?:Record<string,unknown>};

function checkedTexts(value:unknown){
 if(!Array.isArray(value)||value.length<1||value.length>8||value.some(text=>typeof text!=='string'||!text.trim()||text.length>8000))throw Error('Embedding batch must contain 1–8 short texts');
 return value as string[];
}

export function createSemanticEmbeddingWorkerHandler(ports:{
 manifest:SemanticEmbeddingManifest;
 store:Store;
 validateConfig?:(value:unknown,manifest:SemanticEmbeddingManifest)=>boolean;
 loadTokenizer:(repository:string,options:{local_files_only:true;revision:string})=>Promise<any>;
 loadModel:(repository:string,options:{local_files_only:true;revision:string;device:SemanticEmbeddingManifest['device'];dtype:SemanticEmbeddingManifest['dtype']})=>Promise<any>;
 postMessage:(message:{id:unknown;type:'progress'|'done'|'error';value:unknown})=>void;
}){
 const {manifest,store,loadTokenizer,loadModel,postMessage}=ports;
 const validateConfig=ports.validateConfig??validateSemanticEmbeddingConfig;
 let controller:AbortController|undefined,busy=false,model:any=null,tokenizer:any=null;
 let filesForLoad:ReadonlyMap<string,File>|undefined;
 const check=()=>controller!.signal.throwIfAborted();

 // A size probe grants no access. Verify all five pins before either model
 // constructor runs, then serve those exact File snapshots for this load only.
 async function verifiedFiles(signal:AbortSignal,progress:(message:string)=>void){
  const files=new Map<string,File>();
  progress('Verifying embedding files');
  for(const {path} of manifest.files){
   signal.throwIfAborted();
   progress('Verifying '+path);
   const file=await store.read(path,signal,(done,total)=>progress('Verifying '+path+' · '+Math.floor(done/total*100)+'%'));
   signal.throwIfAborted();
   files.set(path,file);
  }
  return files;
 }

 async function embed(value:unknown){
  if(!model||!tokenizer)throw Error('Embedding model not loaded');
  const texts=checkedTexts(value),inputs=tokenizer(texts,{padding:true,truncation:true,max_length:512});
  return withTensorResources(async own=>{
   for(const tensor of Object.values(inputs))own(tensor);
   const outputs=await model(inputs);for(const tensor of Object.values(outputs??{}))own(tensor);const hidden=outputs?.last_hidden_state??outputs?.token_embeddings;
   if(!hidden||hidden.dims?.length!==3||hidden.dims[0]!==texts.length||hidden.dims[2]!==manifest.dimensions)throw Error('Embedding output shape mismatch');
   const pooled=own(hidden.slice(null,0)),normalized=own(pooled.normalize(2,-1)),rows=normalized.tolist();
   if(!Array.isArray(rows)||rows.length!==texts.length||rows.some(row=>{if(!Array.isArray(row)||row.length!==manifest.dimensions)return true;let normSq=0;for(const value of row){if(typeof value!=='number'||!Number.isFinite(value))return true;normSq+=value*value;}return !(normSq>0)||!Number.isFinite(normSq);}))throw Error('Invalid embedding output');
   check();return rows.map(row=>Float32Array.from(row));
  });
 }

 return {
  fileForLoad(path:string){
   controller?.signal.throwIfAborted();
   return filesForLoad?.get(path);
  },
  async handleMessage(data:WorkerMessage){
   if(data?.cmd==='abort'){controller?.abort(Error('Stopped'));return;}
   if(busy){postMessage({id:data?.id,type:'error',value:'Embedding worker busy'});return;}
   busy=true;const active=controller=new AbortController(),progress=(value:string)=>postMessage({id:data.id,type:'progress',value});
   try{
    const args=(data.args??{}) as Record<string,unknown>;let value:unknown;
    if(data.cmd==='status')value=await store.status(active.signal);
    else if(data.cmd==='verify'){
     await verifiedFiles(active.signal,progress);
     value=true;
    }else if(data.cmd==='prepare'){
     value=await store.prepare(args.allowNetwork===true,active.signal,(done,total,phase,path)=>{
      const action=phase==='verifying'?'Verifying':phase==='downloading'?'Downloading':'Preparing';
      progress(action+' '+(path??'embedding files')+' · '+Math.floor(done/total*100)+'%');
     },(args.localFiles as File[]|undefined)??[]);
    }else if(data.cmd==='load'){
     if(model)throw Error('Embedding model already loaded');
     const files=await verifiedFiles(active.signal,progress);
     const config=files.get('config.json');
     if(!config||!validateConfig(JSON.parse(await config.text()),manifest))throw Error('Invalid semantic embedding model configuration');
     check();
     filesForLoad=files;
     progress('Loading embedding model · WASM');
     let loadedModel:any=null;
     try{
      tokenizer=await loadTokenizer(manifest.repository,{local_files_only:true,revision:manifest.revision});check();
      loadedModel=await loadModel(manifest.repository,{local_files_only:true,revision:manifest.revision,device:manifest.device,dtype:manifest.dtype});
      check();
      model=loadedModel;
      value={model:manifest.id,dimensions:manifest.dimensions,device:manifest.device};
     }catch(error){
      model=null;tokenizer=null;
      if(loadedModel)await Promise.resolve(loadedModel.dispose?.()).catch(()=>{});
      throw error;
     }
    }else if(data.cmd==='embed')value=await embed(args.texts);
    else if(data.cmd==='unload'){
     const old=model;model=null;tokenizer=null;if(old)await old.dispose();value=true;
    }else throw Error('Unknown embedding operation');
    check();postMessage({id:data.id,type:'done',value});
   }catch(error){postMessage({id:data?.id,type:'error',value:active.signal.aborted?'Stopped':error instanceof Error?error.message:'Embedding operation failed'});}
   finally{filesForLoad=undefined;if(controller===active)controller=undefined;busy=false;}
  },
 };
}

export function attachSemanticEmbeddingWorker({manifest,directoryName,wasmURL,mjsURL}:{
 manifest:SemanticEmbeddingManifest;
 directoryName:'babelshelf-semantic-assets-v1'|'babelshelf-semantic-assets-v2';
 wasmURL:string;
 mjsURL:string;
}){
 const networkFetch=globalThis.fetch.bind(globalThis),runtimeURLs=new Set([wasmURL,mjsURL].map(url=>new URL(url,location.href).href));
 globalThis.fetch=(input,options)=>{
  const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url,location.href).href;
  return runtimeURLs.has(url)?networkFetch(input,options):Promise.reject(Error('Network disabled for embedding inference'));
 };
 const store=createPinnedAssetStore(manifest,{directory:async()=>await(await navigator.storage.getDirectory()).getDirectoryHandle(directoryName,{create:true}),fetch:networkFetch});
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest,
  store,
  loadTokenizer:(repository,options)=>AutoTokenizer.from_pretrained(repository,options),
  loadModel:(repository,options)=>AutoModel.from_pretrained(repository,options),
  postMessage:message=>self.postMessage(message),
 });
 env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath='/semantic-model/';
 env.useBrowserCache=false;env.useFSCache=false;env.useCustomCache=true;
 env.customCache={
  async match(path:any){
   const requested=String(path),pin=manifest.files.find(file=>requested.replaceAll('\\','/').endsWith('/'+file.path)||requested==='/'+file.path);
   if(!pin)return new Response('Unknown embedding asset',{status:404});
   const file=handler.fileForLoad(pin.path);
   return file?new Response(file):new Response('Embedding asset unavailable',{status:404});
  },
  async put(){throw Error('Use explicit embedding preparation');}
 };
 configureLocalTransformerRuntime(env,wasmURL,mjsURL);
 self.onmessage=({data})=>void handler.handleMessage(data);
}
