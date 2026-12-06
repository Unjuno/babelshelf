import assert from 'node:assert/strict';
import test from 'node:test';
import {semanticEmbeddingManifest,semanticEmbeddingManifestFor} from '../src/semantic-embedding-manifest.ts';
import {createSemanticEmbeddingWorkerHandler} from '../src/semantic-embedding-worker-host.ts';

function validConfigFor(manifest){
 return JSON.stringify({
  model_type:manifest.architecture,
  architectures:['ModernBertModel'],
  hidden_size:manifest.hiddenSize,
  max_position_embeddings:manifest.contextTokens,
  classifier_pooling:manifest.pooling,
 });
}

test('aborted load disposes newly resolved model and allows subsequent load to succeed',async()=>{
 const manifest=semanticEmbeddingManifestFor('granite-embedding-311m-multilingual-r2-onnx');
 const messages=[];
 let disposed=0,loadCalls=0;
 let releaseFirstModel;
 const firstModelPending=new Promise(resolve=>{releaseFirstModel=resolve;});
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest,
  store:{
   async status(){return {filesPresent:true};},
   async read(path){assert.equal(path,'config.json');return new File([validConfigFor(manifest)],'config.json');},
   async prepare(){return {downloadedBytes:0,downloadedAssets:0,assetCount:manifest.files.length};},
  },
  async loadTokenizer(){return ()=>({});},
  async loadModel(){
   loadCalls++;
   if(loadCalls===1){
    await firstModelPending;
    return {dispose:async()=>{disposed++;}};
   }
   return {dispose:async()=>{disposed++;}};
  },
  postMessage:message=>messages.push(message),
 });

 const firstLoad=handler.handleMessage({id:1,cmd:'load'});
 // Wait until loadModel is awaited, then abort before it resolves.
 await new Promise(resolve=>setTimeout(resolve,10));
 await handler.handleMessage({cmd:'abort'});
 releaseFirstModel();
 await firstLoad;

 assert.equal(disposed,1);
 assert.deepEqual(messages.at(-1),{id:1,type:'error',value:'Stopped'});

 // Subsequent load must succeed instead of failing with "Embedding model already loaded".
 await handler.handleMessage({id:2,cmd:'load'});
 assert.deepEqual(messages.at(-1),{
  id:2,
  type:'done',
  value:{model:manifest.id,dimensions:manifest.dimensions,device:manifest.device},
 });

 await handler.handleMessage({id:3,cmd:'unload'});
 assert.equal(disposed,2);
 assert.deepEqual(messages.at(-1),{id:3,type:'done',value:true});
});

test('worker host validates config against the exact manifest for both 97M and 311M profiles',async()=>{
 for(const manifest of [semanticEmbeddingManifest,semanticEmbeddingManifestFor('granite-embedding-311m-multilingual-r2-onnx')]){
  const seen=[];
  const messages=[];
  const handler=createSemanticEmbeddingWorkerHandler({
   manifest,
   store:{
    async status(){return {filesPresent:true};},
    async read(){return new File([validConfigFor(manifest)],'config.json');},
    async prepare(){return {downloadedBytes:0,downloadedAssets:0,assetCount:manifest.files.length};},
   },
   validateConfig:(value,target)=>{seen.push(target.id);return true;},
   async loadTokenizer(){return ()=>({});},
   async loadModel(){return {dispose:async()=>{}};},
   postMessage:message=>messages.push(message),
  });
  await handler.handleMessage({id:1,cmd:'load'});
  assert.deepEqual(seen,[manifest.id]);
  assert.deepEqual(messages.at(-1),{
   id:1,
   type:'done',
   value:{model:manifest.id,dimensions:manifest.dimensions,device:manifest.device},
  });
 }
});

test('unknown semantic embedding model id is rejected explicitly',()=>{
 assert.throws(()=>semanticEmbeddingManifestFor('unknown-embedding-model'),/Search model is not supported/);
});
