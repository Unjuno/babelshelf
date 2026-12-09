import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createTextWorkerHost} from '../src/text-worker-host.ts';
import {downloadHuggingFaceModel} from '../src/huggingface-models.ts';
import {inspectCustomDecisionModel,prepareDecisionFile,decisionManifest} from '../src/decision-assets.ts';
import {usePendingNoteReviewWorkflow} from '../src/use-pending-note-review-workflow.ts';
import {makePendingNoteReview} from '../src/pending-note-review.ts';

const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b;};
const u64=n=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b;};
const str=s=>Buffer.concat([u64(Buffer.byteLength(s)),Buffer.from(s)]);
function minimalGgufBytes(){
 const entries=[['general.architecture',8,str('qwen35')],['qwen35.context_length',4,u32(4096)],['tokenizer.ggml.model',8,str('gpt2')],['tokenizer.chat_template',8,str('{{ messages }}')],['tokenizer.ggml.tokens',9,Buffer.concat([u32(8),u64(1),str('a')])]];
 const header=Buffer.concat([Buffer.from('GGUF'),u32(3),u64(1),u64(entries.length),...entries.map(([k,t,v])=>Buffer.concat([str(k),u32(t),v])),str('weight'),u32(1),u64(128),u32(143),u64(0)]);
 return Buffer.concat([header,Buffer.alloc((32-header.length%32)%32),Buffer.alloc(512)]);
}

test('text-worker-host stops late-resolved runtime on dispose during init and ignores null messages',async()=>{
 const sent=[];
 let resolveRuntime;
 let stopCalls=0,disposeChildrenCalls=0;
 const host=createTextWorkerHost(
  ()=>new Promise(resolve=>{resolveRuntime=resolve;}),
  msg=>sent.push(msg),
  ()=>{disposeChildrenCalls++;}
 );
 await host({data:null});
 const initPromise=host({data:{id:1,cmd:'init'}});
 await host({data:{id:0,cmd:'dispose'}});
 assert.equal(disposeChildrenCalls,1);
 resolveRuntime({
  assets:{ready:true},
  stop(){stopCalls++;},
  async load(){},
  async unload(){},
  async count(){return 0;},
  async generate(){return '';}
 });
 await initPromise;
 assert.equal(stopCalls,1,'late-resolved runtime must be stopped');
 assert.equal(disposeChildrenCalls,2,'disposeChildren must run again after late runtime resolves');
 assert.ok(sent.some(m=>m.id===1&&m.type==='error'&&m.value==='Stopped'));
});

test('huggingface-models cancels stalled stream on abort and cancels non-206 response body',async()=>{
 const bytes=minimalGgufBytes();
 const files=new Map();
 const removed=[];
 const staging={
  async getFileHandle(name){
   if(!files.has(name))files.set(name,new Uint8Array(0));
   return {
    async createWritable(){
     let buf=new Uint8Array(0);
     return {
      async write(chunk){buf=new Uint8Array(chunk);},
      async seek(){},
      async truncate(){},
      async close(){files.set(name,buf);},
      async abort(){}
     };
    },
    async getFile(){return new File([files.get(name)??new Uint8Array(0)],name);}
   };
  },
  async removeEntry(name){removed.push(name);files.delete(name);}
 };
 const storage={async getDirectory(){return {async getDirectoryHandle(){return staging;}};}};
 const file={path:'model.gguf',bytes:bytes.length};
 const repo={repo:'org/model',revision:'a'.repeat(40),license:'apache-2.0',architecture:'qwen35',files:[file]};

 let non206Cancelled=0,calls1=0;
 const non206Stream=new ReadableStream({
  start(c){c.enqueue(new Uint8Array([1,2]));},
  cancel(){non206Cancelled++;}
 });
 await assert.rejects(
  downloadHuggingFaceModel(repo,file,{
   storage,
   fetcher:async()=>{
    calls1++;
    if(calls1===1)return new Response(bytes,{status:206,headers:{'content-range':`bytes 0-${bytes.length-1}/${bytes.length}`}});
    return new Response(non206Stream,{status:200});
   }
  }),
  /range requests/
 );
 assert.equal(non206Cancelled,1,'non-206 stream must be cancelled');

 let stalledCancelled=0,calls2=0;
 const controller=new AbortController();
 const stalledStream=new ReadableStream({
  start(){},
  cancel(){stalledCancelled++;}
 });
 const dl=downloadHuggingFaceModel(repo,file,{
  signal:controller.signal,
  storage,
  fetcher:async()=>{
   calls2++;
   if(calls2===1)return new Response(bytes,{status:206,headers:{'content-range':`bytes 0-${bytes.length-1}/${bytes.length}`}});
   return new Response(stalledStream,{
    status:206,
    headers:{'content-range':`bytes 0-${bytes.length-1}/${bytes.length}`,'content-length':String(bytes.length)}
   });
  }
 });
 setTimeout(()=>controller.abort(),25);
 await assert.rejects(dl,/abort/i);
 assert.equal(stalledCancelled,1,'stalled reader must be cancelled on abort');
 assert.ok(removed.length>=1,'staging file must be cleaned up');
});

test('decision-assets wraps corrupt JSON, cancels non-OK body, and cancels stalled streams on abort',async()=>{
 const badFiles=[
  new File(['{bad json'],'config.json'),
  new File(['{}'],'tokenizer.json'),
  new File(['{}'],'tokenizer_config.json'),
  new File(['x'],'model_quantized.onnx'),
  new File(['y'],'model_quantized.onnx_data')
 ];
 await assert.rejects(inspectCustomDecisionModel(badFiles),/Decision model metadata invalid/);

 const pin=decisionManifest.files.find(f=>f.path==='config.json')??decisionManifest.files[0];
 let badStatusCancelled=0;
 const badStatusStream=new ReadableStream({start(c){c.enqueue(new Uint8Array([1]));},cancel(){badStatusCancelled++;}});
 const emptyDir={async getFileHandle(){throw Object.assign(Error('missing'),{name:'NotFoundError'});}};
 await assert.rejects(
  prepareDecisionFile(pin.path,true,new AbortController().signal,()=>{},{
   directory:async()=>emptyDir,
   fetch:async()=>new Response(badStatusStream,{status:503})
  }),
  /Decision download failed/
 );
 assert.equal(badStatusCancelled,1,'non-OK decision response body must be cancelled');

 let stalledCancelled=0;
 const ac=new AbortController();
 const stalledStream=new ReadableStream({start(){},cancel(){stalledCancelled++;}});
 let removedCount=0;
 const mockDir={
  async getFileHandle(_name,opts){
   if(!opts?.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
   return {async createWritable(){return {async write(){},async close(){},async abort(){}};}};
  },
  async removeEntry(){removedCount++;}
 };
 const p=prepareDecisionFile(pin.path,true,ac.signal,()=>{},{
  directory:async()=>mockDir,
  fetch:async()=>new Response(stalledStream,{status:200})
 });
 setTimeout(()=>ac.abort(),25);
 await assert.rejects(p,/Stopped/);
 assert.equal(stalledCancelled,1,'stalled decision stream must be cancelled on abort');
 assert.equal(removedCount,1,'uncommitted file should be removed on abort');
});

test('usePendingNoteReviewWorkflow guards stale refresh() and superseded queued replace()',async()=>{
 const older=makePendingNoteReview({id:'n1',path:'Notes/old.md',body:'old body',kind:'original',sources:[]},'t1','2026-12-09T00:00:00.000Z');
 const newer=makePendingNoteReview({id:'n2',path:'Notes/new.md',body:'new body',kind:'original',sources:[]},'t2','2026-12-09T00:01:00.000Z');
 const replaced=makePendingNoteReview({id:'n3',path:'Notes/rep.md',body:'rep body',kind:'original',sources:[]},'t3','2026-12-09T00:02:00.000Z');
 let resolveRead,resolveFirstUpdate;
 let updateCalls=0;
 let api;
 function Harness(){
  api=usePendingNoteReviewWorkflow({
   read:()=>new Promise(r=>{resolveRead=r;}),
   update:async(_expected,next)=>{
    updateCalls++;
    if(updateCalls===1)return new Promise(r=>{resolveFirstUpdate=()=>r(next);});
    return next;
   }
  });
  return null;
 }
 renderToStaticMarkup(React.createElement(Harness));

 const refreshPromise=api.refresh();
 api.adoptSaved(newer);
 resolveRead(older);
 await refreshPromise;
 assert.equal(api.currentReview()?.turnId,'t2','stale refresh must not overwrite newer adopted review');

 const firstReplace=api.replace(newer,replaced);
 await Promise.resolve();
 const secondReplace=api.replace(replaced,older);
 api.adoptSaved(newer);
 resolveFirstUpdate();
 await Promise.all([firstReplace,secondReplace]);
 assert.equal(updateCalls,1,'superseded queued replace must skip update()');
 assert.equal(api.currentReview()?.turnId,'t2');
});
