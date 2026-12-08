import test from 'node:test';
import assert from 'node:assert/strict';
import {createSemanticEmbeddingWorkerHandler} from '../src/semantic-embedding-worker-host.ts';
import {speechReady} from '../src/speech-assets.ts';
import {visionManifest,visionReady} from '../src/vision-assets.ts';

test('semantic-embedding-worker-host disposes all output tensors including pooler_output and clears tokenizer on post-tokenizer abort',async()=>{
 const disposed=[],messages=[];
 const makeTensor=(name,dims,rows)=>({
  dims,
  dispose(){disposed.push(name);},
  slice(){return makeTensor(name+':sliced',[1,2],rows);},
  normalize(){return makeTensor(name+':norm',[1,2],rows);},
  tolist(){return rows;}
 });
 const manifest={id:'granite-97m',repository:'local/granite',revision:'r1',dimensions:2,device:'wasm',dtype:'q8',files:[{path:'config.json',bytes:2,sha256:'0'.repeat(64)}]};
 let handler;
 let abortAfterTokenizer=true;
 handler=createSemanticEmbeddingWorkerHandler({
  manifest,
  store:{
   status:async()=>({filesPresent:true}),
   read:async()=>new File(['{}'],'config.json'),
   prepare:async()=>true
  },
  validateConfig:()=>true,
  loadTokenizer:async()=>{
   if(abortAfterTokenizer){abortAfterTokenizer=false;await handler.handleMessage({cmd:'abort'});}
   return ()=>({input_ids:makeTensor('input_ids',[1,2],[[1,2]])});
  },
  loadModel:async()=>async()=>({
   last_hidden_state:makeTensor('last_hidden_state',[1,1,2],[[1,0]]),
   pooler_output:makeTensor('pooler_output',[1,2],[[0.5,0.5]])
  }),
  postMessage:msg=>messages.push(msg)
 });

 // 1. Abort right after loadTokenizer clears tokenizer and rejects with Stopped
 await handler.handleMessage({id:1,cmd:'load'});
 assert.equal(messages.at(-1).type,'error');
 assert.equal(messages.at(-1).value,'Stopped');

 // 2. Subsequent load succeeds and embed disposes every output tensor (including pooler_output)
 await handler.handleMessage({id:2,cmd:'load'});
 assert.equal(messages.at(-1).type,'done');
 await handler.handleMessage({id:3,cmd:'embed',args:{texts:['hello']}});
 assert.equal(messages.at(-1).type,'done');
 assert.ok(disposed.includes('last_hidden_state'));
 assert.ok(disposed.includes('pooler_output'),'auxiliary output tensors like pooler_output must be disposed');
 assert.ok(disposed.includes('input_ids'));
});

test('speechReady and visionReady honor a pre-aborted AbortSignal without touching caches',async()=>{
 const ac=new AbortController();
 ac.abort();
 assert.equal(await speechReady('whisper-tiny',ac.signal),false);
 assert.equal(await visionReady(ac.signal),false);
 assert.ok(visionManifest.files.length>0);
});
