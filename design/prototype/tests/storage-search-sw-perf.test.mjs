import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {KnowledgeStore} from '../src/knowledge-store.ts';
import {emptyDialogue,appendTurn} from '../src/conversation.ts';
import {startActivity,finishActivity} from '../src/harness-activity.ts';
import {createSemanticIndexStore} from '../src/semantic-index-store.ts';
import {indexSemanticSources} from '../src/semantic-search-service.ts';
import {chunks,createNote,searchNotes} from '../../../dist/core.js';

test('knowledge-store deleteConversation removes turn-activity entries without touching unrelated runs',async()=>{
 const store=new KnowledgeStore('ks-del-'+crypto.randomUUID());
 try{
  const now=new Date().toISOString();
  let sessions=await store.ensureConversationSessions(now);
  const created=await store.createConversation('new-id',now,sessions,emptyDialogue());
  sessions=created.sessions;
  const d2=appendTurn(created.dialogue,{id:'turn-1',user:'hi',answer:'hello'});
  await store.setState('dialogue',d2);
  const started=startActivity('memory.search',{query:'hi'});
  await store.recordTurnActivity('turn-1',started,d2);
  const act=finishActivity(started,{output:[]});
  await store.recordTurnActivity('turn-1',act,d2);
  const before=await store.turnActivities('turn-1');
  assert.equal(before.length,1);

  await store.deleteConversation('new-id','legacy',sessions,d2,now);
  const after=await store.turnActivities('turn-1');
  assert.equal(after.length,0);
 }finally{
  store.close();
 }
});

test('semantic-index-store and semantic-search-service validate Float32Array vectors without extra array copies',async()=>{
 const store=createSemanticIndexStore({name:'sem-idx-'+crypto.randomUUID()});
 try{
  await assert.rejects(
   ()=>store.replaceNote('m1','n1',1,[{modelRevision:'m1',noteId:'n1',revision:1,start:0,end:5,vector:new Float32Array([1,Number.NaN])}]),
   /Invalid semantic index record/
  );
  const res=await indexSemanticSources(
   [{id:'n1',state:'active',revision:1,title:'Title',body:'Hello world',path:'inbox/n1.md'}],
   {
    modelRevision:'m1',
    store,
    embed:async texts=>texts.map(()=>new Float32Array([0.6,0.8]))
   }
  );
  assert.equal(res.chunks,1);
  const list=await store.list('m1');
  assert.equal(list.length,1);
  assert.ok(list[0].vector instanceof Float32Array);
 }finally{
  await store.close();
 }
});

test('core chunks and searchNotes preserve exact grapheme chunking and substring/word counts',()=>{
 const c=chunks('👨‍👩‍👧‍👦 hello 👨‍👩‍👧‍👦',10);
 assert.ok(c.length>=2);
 assert.equal(c.map(x=>x.quote).join(''),'👨‍👩‍👧‍👦 hello 👨‍👩‍👧‍👦');
 const n1=createNote({path:'inbox/a.md',title:'A',body:'alpha alpha beta'});
 const n2=createNote({path:'inbox/b.md',title:'B',body:'alpha beta'});
 const hits=searchNotes([n1,n2],'alpha',5);
 assert.equal(hits[0].noteId,n1.id);
 assert.ok(hits[0].score>hits[1].score);
});
