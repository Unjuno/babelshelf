import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {createSemanticEmbeddingClient} from '../src/semantic-embedding-client.ts';
import {createSemanticIndexStore} from '../src/semantic-index-store.ts';

test('semantic embedding client terminates worker on onerror and onmessageerror',async()=>{
 for(const hook of ['onerror','onmessageerror']){
  let terminated=0;
  const worker={
   onmessage:null,
   onerror:null,
   onmessageerror:null,
   postMessage(){},
   terminate(){terminated++;},
  };
  const client=createSemanticEmbeddingClient(worker);
  const pending=client.status();
  worker[hook]({});
  await assert.rejects(pending,/Embedding worker stopped/);
  assert.equal(terminated,1);
  assert.equal(client.failed,true);
 }
});

test('semantic index store automatically reopens after deleteDatabase triggers onversionchange',async()=>{
 const name='babelshelf-semantic-index-reopen-'+crypto.randomUUID();
 const store=createSemanticIndexStore({name});
 try{
  const record={modelRevision:'rev-1',noteId:'n1',revision:1,start:0,end:5,quote:'hello',vector:new Float32Array([1,0,0])};
  await store.replaceNote('rev-1','n1',1,[record]);
  assert.equal((await store.list('rev-1')).length,1);

  // Trigger onversionchange by deleting the database while the store holds a cached handle.
  await new Promise((resolve,reject)=>{
   const req=indexedDB.deleteDatabase(name);
   req.onsuccess=()=>resolve();
   req.onerror=()=>reject(req.error);
  });

  // Subsequent operations must transparently reopen instead of failing with InvalidStateError.
  assert.deepEqual(await store.list('rev-1'),[]);
  await store.replaceNote('rev-1','n1',1,[record]);
  assert.equal((await store.list('rev-1')).length,1);
 }finally{
  await store.close();
 }
});
