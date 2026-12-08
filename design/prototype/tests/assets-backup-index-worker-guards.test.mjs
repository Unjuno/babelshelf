import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createPinnedAssetStore} from '../src/pinned-text-assets.ts';
import {validateTurnActivityBackup,turnActivityPageKey} from '../src/turn-activity-pages.ts';
import {startActivity,finishActivity} from '../src/harness-activity.ts';
import {createSemanticIndexStore} from '../src/semantic-index-store.ts';

test('pinned-text-assets cancels non-206 resumable response body without locking stream',async()=>{
 const rangeBytes=16*1024*1024,totalBytes=rangeBytes+128;
 const digest=createHash('sha256').update(new Uint8Array([1,2,3])).digest('hex');
 const pin={path:'model.gguf',url:'https://huggingface.co/test/resolve/'+'a'.repeat(40)+'/model.gguf',bytes:totalBytes,sha256:digest};
 const files=new Map([[digest,new Blob([])]]);
 const directory={async getFileHandle(name){return {async getFile(){return files.get(name)??new Blob([]);}};}};
 let cancelled=0;
 const stream=new ReadableStream({
  start(controller){controller.enqueue(new Uint8Array([1,2,3,4]));},
  cancel(){cancelled++;}
 });
 const manifest={id:'lfm3-1.7b-qad-q4-0',revision:'a'.repeat(40),runtime:{revision:'test-runtime'},files:[pin]};
 const store=createPinnedAssetStore(manifest,{
  directory:async()=>directory,
  fetch:async()=>new Response(stream,{status:200})
 });
 await assert.rejects(store.prepare(true,new AbortController().signal),/Resumable model download requires range requests/);
 assert.equal(cancelled,1,'non-206 response stream must be cancelled');
 assert.equal(stream.locked,false,'non-206 response stream must not remain locked');
});

test('validateTurnActivityBackup rejects dangling turn-activity-page without matching meta',()=>{
 const item=finishActivity(startActivity('memory.search',{query:'orphan'}),{output:[]});
 const runs=[{
  key:turnActivityPageKey('turn-orphan',0),
  value:{schema:1,type:'turn-activity-page',turnId:'turn-orphan',page:0,items:[item]}
 }];
 assert.throws(()=>validateTurnActivityBackup([],runs),/Dangling activity page/);
});

test('semantic-index-store list() does not emit unhandledRejection when getAll request fails',async()=>{
 const store=createSemanticIndexStore({name:'semantic-list-err-'+crypto.randomUUID()});
 const unhandled=[];
 const onUnhandled=reason=>unhandled.push(reason);
 process.on('unhandledRejection',onUnhandled);
 const origGetAll=IDBIndex.prototype.getAll;
 try{
  // Seed DB initialization first
  assert.deepEqual(await store.list('model@rev1'),[]);
  // Force getAll to trigger request error + transaction abort
  IDBIndex.prototype.getAll=function(){
   const tx=this.objectStore.transaction;
   const fakeReq={result:undefined,error:new DOMException('Simulated read failure','UnknownError'),onsuccess:null,onerror:null};
   queueMicrotask(()=>{
    fakeReq.onerror?.(new Event('error'));
    try{tx.abort();}catch{}
   });
   return fakeReq;
  };
  await assert.rejects(()=>store.list('model@rev1'),/Simulated read failure|aborted/i);
  await new Promise(r=>setTimeout(r,20));
  assert.equal(unhandled.length,0,'must not emit unhandledRejection on list() failure');
 }finally{
  IDBIndex.prototype.getAll=origGetAll;
  process.off('unhandledRejection',onUnhandled);
  await store.close();
 }
});

test('custom-tool-worker recovers cleanly after oversized input error without leaking handles or locking active state',async()=>{
 const posted=[];
 const savedOnMessage=globalThis.onmessage,savedPostMessage=globalThis.postMessage;
 globalThis.postMessage=msg=>posted.push(msg);
 try{
  await import('../src/custom-tool-worker.ts');
  assert.equal(typeof globalThis.onmessage,'function');

  // 1) Oversized input (> 8,000 bytes) must fail cleanly and reset active=false
  globalThis.onmessage({data:{
   type:'run',
   code:'({input}) => input',
   input:'x'.repeat(9000),
   capabilities:[],
   timeoutMs:500,
   memoryLimitBytes:8*1024*1024
  }});
  await new Promise(r=>setTimeout(r,50));
  assert.equal(posted.length,1);
  assert.equal(posted[0].type,'error');

  // 2) Subsequent valid run must NOT fail with "Custom tool worker is already running"
  posted.length=0;
  globalThis.onmessage({data:{
   type:'run',
   code:'({input}) => ({ok: input.n + 1})',
   input:{n:41},
   capabilities:[],
   timeoutMs:500,
   memoryLimitBytes:8*1024*1024
  }});
  for(let i=0;i<40&&!posted.some(m=>m.type==='result'||m.type==='error');i++){
   await new Promise(r=>setTimeout(r,50));
  }
  const resultMsg=posted.find(m=>m.type==='result');
  assert.ok(resultMsg,`expected result message, got ${JSON.stringify(posted)}`);
  assert.deepEqual(resultMsg.value,{ok:42});
 }finally{
  globalThis.onmessage=savedOnMessage;
  globalThis.postMessage=savedPostMessage;
 }
});
