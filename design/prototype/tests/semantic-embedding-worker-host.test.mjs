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
  classifier_pooling:manifest.classifierPooling,
 });
}

test('aborted load disposes newly resolved model and allows subsequent load to succeed',async()=>{
 const manifest=semanticEmbeddingManifestFor('granite-embedding-311m-multilingual-r2-onnx');
 const messages=[];
 let disposed=0,loadCalls=0;
 let releaseFirstModel,signalFirstModel;
 const firstModelEntered=new Promise(resolve=>{signalFirstModel=resolve;});
 const firstModelPending=new Promise(resolve=>{releaseFirstModel=resolve;});
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest,
  store:{
   async status(){return {filesPresent:true};},
   async read(path){
    assert.ok(manifest.files.some(file=>file.path===path));
    return new File([path==='config.json'?validConfigFor(manifest):path],path);
   },
   async prepare(){return {downloadedBytes:0,downloadedAssets:0,assetCount:manifest.files.length};},
  },
  async loadTokenizer(){return ()=>({});},
  async loadModel(){
   loadCalls++;
   if(loadCalls===1){
    signalFirstModel();await firstModelPending;
    return {dispose:async()=>{disposed++;}};
   }
   return {dispose:async()=>{disposed++;}};
  },
  postMessage:message=>messages.push(message),
 });

 const firstLoad=handler.handleMessage({id:1,cmd:'load'});
 // Wait until loadModel is awaited, then abort before it resolves.
 await firstModelEntered;
 await handler.handleMessage({cmd:'abort'});
 releaseFirstModel();
 await firstLoad;

 assert.equal(disposed,1);
 assert.equal(handler.fileForLoad('config.json'),undefined);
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

test('Load verifies the complete profile once and exposes those exact files only during construction',async()=>{
 const manifest=semanticEmbeddingManifest,paths=manifest.files.map(file=>file.path);
 const files=new Map(paths.map(path=>[path,new File([path==='config.json'?validConfigFor(manifest):path],path)]));
 const reads=[],messages=[];
 let failWeights=true,started=0;
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest,
  store:{
   async read(path,signal,progress){
    signal.throwIfAborted();reads.push(path);
    if(failWeights&&path==='onnx/model_quantized.onnx')throw Error('Asset verification failed');
    progress(1,1);
    return files.get(path);
   },
   async prepare(){assert.fail('Load cannot acquire missing assets');},
  },
  async loadTokenizer(){
   started++;assert.deepEqual(reads,paths);
   for(const path of paths)assert.equal(handler.fileForLoad(path),files.get(path));
   assert.equal(handler.fileForLoad('unlisted.json'),undefined);
   return ()=>({});
  },
  async loadModel(){
   assert.equal(handler.fileForLoad('config.json'),files.get('config.json'));
   assert.equal(handler.fileForLoad('onnx/model_quantized.onnx'),files.get('onnx/model_quantized.onnx'));
   return {dispose:async()=>{}};
  },
  postMessage:message=>messages.push(message)
 });
 await handler.handleMessage({id:1,cmd:'load'});
 assert.deepEqual(messages.at(-1),{id:1,type:'error',value:'Asset verification failed'});
 assert.equal(started,0);assert.equal(handler.fileForLoad('config.json'),undefined);
 failWeights=false;reads.length=0;
 await handler.handleMessage({id:2,cmd:'verify'});
 assert.equal(messages.at(-1).type,'done');assert.deepEqual(reads,paths);
 assert.equal(started,0);assert.equal(handler.fileForLoad('config.json'),undefined);
 reads.length=0;
 await handler.handleMessage({id:3,cmd:'load'});
 assert.equal(messages.at(-1).type,'done');
 assert.equal(started,1);assert.deepEqual(reads,paths);
 assert.equal(handler.fileForLoad('config.json'),undefined);
 assert.ok(messages.some(m=>m.id===3&&m.type==='progress'&&m.value==='Verifying onnx/model_quantized.onnx · 100%'));
});

test('stopping a file check prevents setup and releases any partial file set',async()=>{
 const messages=[],reads=[];
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest:semanticEmbeddingManifest,postMessage:value=>messages.push(value),
  store:{async read(path){
   reads.push(path);
   await handler.handleMessage({cmd:'abort'});
   return new File([validConfigFor(semanticEmbeddingManifest)],path);
  }},
  async loadTokenizer(){assert.fail('The load was stopped');},
  async loadModel(){assert.fail('The load was stopped');},
 });
 await handler.handleMessage({id:1,cmd:'load'});
 assert.equal(reads.length,1);
 assert.deepEqual(messages.at(-1),{id:1,type:'error',value:'Stopped'});
 assert.equal(handler.fileForLoad('config.json'),undefined);
});

test('preparation labels each file and phase so a new percentage has a visible reason',async()=>{
 const messages=[];
 const handler=createSemanticEmbeddingWorkerHandler({
  manifest:semanticEmbeddingManifest,postMessage:message=>messages.push(message),
  store:{async prepare(_allow,_signal,progress){
   progress(100,100,'verifying','config.json');
   progress(5,100,'downloading','tokenizer.json');
   progress(1,100,'verifying','tokenizer.json');
   return {assetCount:5};
  }}
 });
 await handler.handleMessage({id:1,cmd:'prepare',args:{allowNetwork:true}});
 assert.deepEqual(messages.filter(m=>m.type==='progress').map(m=>m.value),[
  'Verifying config.json · 100%',
  'Downloading tokenizer.json · 5%',
  'Verifying tokenizer.json · 1%'
 ]);
});
