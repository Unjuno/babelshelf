import test from 'node:test';
import assert from 'node:assert/strict';
import {createSemanticSearchSession,createSemanticSearchRuntimeSessions} from '../src/semantic-search-session.ts';
import {rankSemanticVectors} from '../src/semantic-search-core.ts';
import {prepareOriginal,originalNote,originalKey,validateOriginalLinks} from '../src/original-assets.ts';

test('createSemanticSearchSession does not clear a live worker when an older superseded create() rejects',async()=>{
 let rejectFirst;
 const live={id:'worker-2',close:async()=>{}};
 let calls=0;
 const session=createSemanticSearchSession(()=>{
  calls++;
  if(calls===1)return new Promise((_,reject)=>{rejectFirst=reject;});
  return Promise.resolve(live);
 });
 const first=session.get();
 first.catch(()=>{});
 const closing=session.close();
 const second=await session.get();
 assert.equal(second,live);
 rejectFirst(Error('stale create failed'));
 await closing;
 await Promise.resolve();
 assert.equal(await session.get(),live);
 assert.equal(calls,2);
});

test('createSemanticSearchRuntimeSessions switches cleanly to model-B after model-A creation fails',async()=>{
 let rejectA;
 const runtimeB={model:'model-B',close:async()=>{}};
 const manager=createSemanticSearchRuntimeSessions(modelId=>{
  if(modelId==='model-A')return new Promise((_,reject)=>{rejectA=reject;});
  return Promise.resolve(runtimeB);
 });
 const reqA=manager.get('model-A');
 reqA.catch(()=>{});
 await Promise.resolve();await Promise.resolve();
 const reqB=manager.get('model-B');
 rejectA?.(Error('broken model A'));
 assert.equal(await reqB,runtimeB);
});

test('rankSemanticVectors computes exact cosine similarity without allocating normalized copies per candidate',()=>{
 const hits=rankSemanticVectors(
  new Float32Array([3,4]),
  [
   {noteId:'n1',revision:1,start:0,end:5,quote:'hello',modelRevision:'rev1',vector:new Float32Array([6,8])},
   {noteId:'n2',revision:1,start:0,end:5,quote:'world',modelRevision:'rev1',vector:[0,0]},
   {noteId:'n3',revision:1,start:0,end:5,quote:'other',modelRevision:'rev1',vector:[3,NaN]}
  ],
  'rev1'
 );
 assert.equal(hits.length,1);
 assert.equal(hits[0].noteId,'n1');
 assert.ok(Math.abs(hits[0].score-1)<1e-6);
});

test('validateOriginalLinks validates text and binary originals while reusing verified bytes',async()=>{
 const textAsset=await prepareOriginal(new File(['hello world'],'hello.txt',{type:'text/plain'}),'orig-text-1');
 const binAsset=await prepareOriginal(new File([new Uint8Array([1,2,3,4])],'pic.png',{type:'image/png'}),'orig-bin-1');
 const notes=[originalNote(textAsset),originalNote(binAsset)];
 const runs=[{key:originalKey(textAsset.id),value:textAsset},{key:originalKey(binAsset.id),value:binAsset}];
 assert.doesNotThrow(()=>validateOriginalLinks(notes,[],runs));
});
