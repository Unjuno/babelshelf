import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import 'fake-indexeddb/auto';
import {KnowledgeStore} from '../src/knowledge-store.ts';
import {observeOfflineRegistration} from '../src/offline-shell.ts';
import {createLocalGgufAssetStore} from '../src/local-gguf-asset-store.ts';
import {VisionClient} from '../src/vision-control.ts';
import {prepareOriginal,originalNote,originalKey,originalRef} from '../src/original-assets.ts';
import {makeOcrText,ocrTextNote} from '../src/ocr-text.ts';
import {appendTurn,emptyDialogue} from '../src/conversation.ts';

async function mutate(store,objectStore,key,value){
 const db=await store.open();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction(objectStore,'readwrite');
  tx.objectStore(objectStore).put(value,...(objectStore==='notes'?[]:[key]));
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
 });
}

test('purging a withdrawn derived reading note with removeConversationLinks strips only attachment.reading while keeping the parent original',async()=>{
 const store=new KnowledgeStore('purge-derived-reading-'+crypto.randomUUID());
 await store.initialize([]);
 await store.setState('folders',[]);await store.setState('trash',[]);
 try{
  const asset=await prepareOriginal(new File(['img'],'photo.png',{type:'image/png'}),'orig-photo');
  const origNote=originalNote(asset);
  const readingNote=ocrTextNote('ocr-derived',asset,makeOcrText(asset,'eng',{width:100,height:100,processedWidth:100,processedHeight:100,frame:0,orientation:'browser-decoded'},'Detected sign text',[]));
  await mutate(store,'notes',null,origNote);
  await mutate(store,'runs',originalKey(asset.id),asset);
  await mutate(store,'notes',null,readingNote);
  const dialogue=appendTurn(emptyDialogue(),{id:'turn-ocr',user:'Read sign',attachments:[{id:asset.id,name:asset.name,kind:asset.kind,status:'Ready',size:asset.bytes,asset:originalRef(asset),reading:{kind:'ocr',noteId:readingNote.id,revision:1}}]});
  await mutate(store,'settings','ui-v1-dialogue',dialogue);
  const views=await store.views();
  const next=await store.recoverMemory({kind:'delete',target:{kind:'file',value:readingNote.id},expectedNotes:views,id:'ocr-batch',label:'photo-ocr.md'},[],[]);
  const kept=await store.purgeMemory([next.trash[0]],next.trash,{removeConversationLinks:false});
  assert.deepEqual(kept.retainedBatchIds,['ocr-batch']);
  const purged=await store.purgeMemory([next.trash[0]],next.trash,{removeConversationLinks:true});
  assert.deepEqual(purged.purgedBatchIds,['ocr-batch']);
  assert.deepEqual(purged.retainedBatchIds,[]);
  const nextDialogue=await store.getState('dialogue');
  assert.equal(nextDialogue.turns[0].attachments.length,1);
  assert.equal(nextDialogue.turns[0].attachments[0].asset.id,asset.id);
  assert.equal(nextDialogue.turns[0].attachments[0].reading,undefined);
  const state=await store.snapshot();
  assert.ok(!state.notes.some(n=>n.id===readingNote.id));
  assert.ok(state.notes.some(n=>n.id===origNote.id));
 }finally{store.close();}
});

test('observeOfflineRegistration observes an activating active worker until activated and cleans up listeners',async()=>{
 class FakeWorker extends EventTarget{
  state;
  constructor(state){super();this.state=state;}
  set(next){this.state=next;this.dispatchEvent(new Event('statechange'));}
 }
 const active=new FakeWorker('activating');
 const registration=Object.assign(new EventTarget(),{installing:null,waiting:null,active});
 const seen=[];
 const stop=observeOfflineRegistration(registration,status=>seen.push(status));
 assert.deepEqual(seen,['Installing']);
 active.set('activated');
 assert.deepEqual(seen,['Installing','Installed']);
 stop();
 active.set('redundant');
 assert.deepEqual(seen,['Installing','Installed']);
});

test('aborted GGUF copy cancels the source stream reader and aborts the OPFS writer',async()=>{
 const bytes=new Uint8Array(30).fill(1),sha=createHash('sha256').update(bytes).digest('hex');
 const files=new Map();
 let streamCalls=0,cancelled=false,writerAborted=false;
 const directory={
  async getFileHandle(name,{create=false}={}){
   if(!files.has(name)){if(!create)throw new DOMException('missing','NotFoundError');files.set(name,new Blob([]));}
   return {
    getFile:async()=>files.get(name),
    async createWritable(){return {async write(){},async close(){},async abort(){writerAborted=true;}};}
   };
  },
  async removeEntry(name){files.delete(name);}
 };
 const model={id:'local-'+sha,label:'My LFM2',engine:'wllama-lfm2',revision:'sha256:'+sha,file:{bytes:bytes.length,sha256:sha}};
 const controller=new AbortController(),file=new File([bytes],'model.gguf');
 const origStream=file.stream.bind(file);
 file.stream=()=>{
  streamCalls++;
  if(streamCalls===1)return origStream();
  queueMicrotask(()=>controller.abort());
  return {getReader:()=>({closed:new Promise(()=>{}),async read(){return {done:true,value:undefined};},async cancel(){cancelled=true;},releaseLock(){}})};
 };
 const store=createLocalGgufAssetStore(model,{directory:async()=>directory});
 await assert.rejects(store.prepare(false,controller.signal,()=>{},[file]),{name:'AbortError'});
 assert.equal(cancelled,true);
 assert.equal(writerAborted,true);
});

test('ReaderOperationClient settles pending inference and releases lease on worker onmessageerror',async()=>{
 let worker=null,released=false,terminated=false;
 const client=new VisionClient(
  ()=>worker={postMessage(){queueMicrotask(()=>worker.onmessageerror?.());},terminate(){terminated=true;}},
  ()=>{},undefined,
  async()=>({protected:true,async release(){released=true;}})
 );
 await assert.rejects(client.call('describe',{prompt:'Describe'}),/Vision runtime failed/);
 assert.equal(terminated,true);
 assert.equal(released,true);
});
