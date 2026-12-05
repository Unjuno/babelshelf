import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {KnowledgeStore} from '../src/knowledge-store.ts';
import {projectNote} from '../src/knowledge-view.ts';
import {createNote} from '../../../dist/core.js';
import {appendTurn,emptyDialogue} from '../src/conversation.ts';
import {prepareOriginal,originalRef,readOriginal} from '../src/original-assets.ts';
import {makePdfText} from '../src/pdf-text.ts';
import {makeTranscript} from '../src/speech-transcript.ts';
import {initialPreferenceNotes,updatePreference} from '../src/preference-records.ts';

test('new file save freezes the reviewed body before opening storage',async()=>{
 const store=new KnowledgeStore('save-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const before=await store.views();
  const after=[...before,projectNote(createNote({path:'Inbox/reviewed.md',body:'Reviewed content.'}))];
  const save=store.commit(before,after);after.at(-1).body='Changed after Save.';
  await save;assert.equal((await store.views()).find(note=>note.path==='Inbox/reviewed.md').body,'Reviewed content.');
 }finally{store.close();}
});

test('direct file edit is one revisioned command and preserves the previous path',async()=>{
 const store=new KnowledgeStore('direct-file-edit-'+crypto.randomUUID()),reopened=new KnowledgeStore(store.name);
 try{
  await store.initialize([{id:'edit-target',path:'Notes/original.md',body:'Original bytes',version:1,history:[]}]);
  const saved=await store.saveFileEdit('edit-target',1,'Notes/renamed.md','Corrected bytes');
  assert.deepEqual({id:saved.id,path:saved.path,body:saved.body,version:saved.version,history:saved.history,paths:saved.paths},{id:'edit-target',path:'Notes/renamed.md',body:'Corrected bytes',version:2,history:['Original bytes'],paths:['Notes/original.md','Notes/renamed.md']});
  await reopened.open();const stored=(await reopened.views()).find(note=>note.id==='edit-target');
  assert.deepEqual(stored,saved);
 }finally{store.close();reopened.close();}
});

test('direct file edit refuses stale revisions, duplicate paths, and managed-setting moves atomically',async()=>{
 const name='direct-file-edit-conflicts-'+crypto.randomUUID(),first=new KnowledgeStore(name),second=new KnowledgeStore(name);
 try{
  await first.initialize([{id:'one',path:'Notes/one.md',body:'v1',version:1,history:[]},{id:'two',path:'Notes/two.md',body:'keep',version:1,history:[]}]);
  await second.views();
  await first.saveFileEdit('one',1,'Notes/one.md','v2');
  await assert.rejects(second.saveFileEdit('one',1,'Notes/one.md','stale'),/Version conflict/);
  await assert.rejects(first.saveFileEdit('one',2,'Notes/two.md','collision'),/path conflict/i);
  assert.deepEqual((await first.views()).map(({id,path,body,version,history})=>({id,path,body,version,history})),[
   {id:'one',path:'Notes/one.md',body:'v2',version:2,history:['v1']},
   {id:'two',path:'Notes/two.md',body:'keep',version:1,history:[]}
  ]);
  const settings=new KnowledgeStore('direct-managed-edit-'+crypto.randomUUID());
  try{
   await settings.initialize(initialPreferenceNotes);const modelSettings=(await settings.views()).find(note=>note.id==='settings-models');
   await assert.rejects(settings.saveFileEdit(modelSettings.id,modelSettings.version,'Notes/models.md','not a setting'),/Settings path is protected/);
   assert.equal((await settings.views()).find(note=>note.id===modelSettings.id).body,modelSettings.body);
  }finally{settings.close();}
 }finally{first.close();second.close();}
});

test('input transaction retains the original attachment snapshot',async()=>{
 const store=new KnowledgeStore('input-asset-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const asset=await prepareOriginal(new File(['Original bytes'],'source.txt',{type:'text/plain'})),ref=originalRef(asset);
  const next=appendTurn(emptyDialogue(),{id:'turn-one',user:'Read this',attachments:[{id:asset.id,name:asset.name,kind:asset.kind,status:'Not prepared',size:asset.bytes,asset:ref}]});
  const save=store.submitInput(undefined,next,[asset]);asset.name='changed.txt';next.turns[0].attachments[0].name='changed.txt';
  await save;assert.equal((await store.getState('dialogue')).turns[0].attachments[0].name,'source.txt');assert.equal(new TextDecoder().decode(readOriginal(await store.original(ref),ref)),'Original bytes');
 }finally{store.close();}
});

test('input transaction freezes the validated dialogue before opening storage',async()=>{
 const store=new KnowledgeStore('input-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const next=appendTurn(emptyDialogue(),{id:'turn-one',user:'Original message',attachments:[]});
  const save=store.submitInput(undefined,next,[]);next.turns[0].user='Changed after validation';
  await save;assert.equal((await store.getState('dialogue')).turns[0].user,'Original message');
 }finally{store.close();}
});

test('input commit rejects a stale model or harness settings revision atomically',async()=>{
 const store=new KnowledgeStore('input-settings-cas-'+crypto.randomUUID());
 try{
  await store.initialize(initialPreferenceNotes);const observed=await store.views(),expected={models:observed.find(note=>note.id==='settings-models').version,harness:observed.find(note=>note.id==='settings-harness').version};
  const next=appendTurn(emptyDialogue(),{id:'turn-one',user:'Use the selected assistant profile',attachments:[]});
  const changed=updatePreference('harness',observed,value=>({...value,replyStyle:'concise'}));await store.commit(observed,changed);
  await assert.rejects(store.submitInput(undefined,next,[],[],expected),/Settings changed in another tab/);
  assert.equal(await store.getState('dialogue'),undefined,'the stale prompt must not be committed');
  const current=await store.views(),revisions={models:current.find(note=>note.id==='settings-models').version,harness:current.find(note=>note.id==='settings-harness').version};
  await store.submitInput(undefined,next,[],[],revisions);assert.equal((await store.getState('dialogue')).turns[0].user,'Use the selected assistant profile');
 }finally{store.close();}
});

test('reviewed PDF text is frozen before the original and extraction are saved',async()=>{
 const store=new KnowledgeStore('pdf-review-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const original=await prepareOriginal(new File(['fixture'],'source.pdf',{type:'application/pdf'}));
  const value=makePdfText(original,1,[{page:1,text:'Reviewed text',regions:[]}]);
  const saving=store.savePdfText('reading-one',value,original);value.text='Modified text';value.pages[0].text='Modified text';value.pages[0].end=value.text.length;
  await saving;assert.equal((await store.all()).find(note=>note.id==='reading-one').revisions[0].body,'Reviewed text');
 }finally{store.close();}
});

test('reviewed transcript and original remain the same while saving',async()=>{
 const store=new KnowledgeStore('speech-review-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const original=await prepareOriginal(new File(['audio fixture'],'source.wav',{type:'audio/wav'}));
  const value=makeTranscript(original,1000,{text:'Reviewed words',chunks:[{text:'Reviewed words',timestamp:[0,1]}]});
  const saving=store.saveTranscript('reading-one',value,original);value.text='Changed words';value.segments[0].text='Changed words';original.name='changed.wav';
  await saving;const notes=await store.all();assert.equal(notes.find(note=>note.id==='reading-one').revisions[0].body,'Reviewed words');assert.equal((await store.original(originalRef(original))).name,'source.wav');
 }finally{store.close();}
});

test('grounded dialogue freezes both the answer and its checked source before storage',async()=>{
 const store=new KnowledgeStore('grounded-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([{id:'source',path:'Notes/source.md',body:'Source text',version:1,history:[]}]);
  const ref={noteId:'source',revision:1,start:0,end:6,quote:'Source'};
  const next=appendTurn(emptyDialogue(),{id:'turn-one',user:'Question',answer:'Supported answer',refs:[ref]});
  const saving=store.compareGroundedDialogue(undefined,next,[ref]);next.turns[0].answer='Changed answer';next.turns[0].refs[0].quote='Forged';
  await saving;const stored=await store.getState('dialogue');assert.equal(stored.turns[0].answer,'Supported answer');assert.equal(stored.turns[0].refs[0].quote,'Source');
 }finally{store.close();}
});

test('dialogue CAS and settings writes freeze their inputs before storage opens',async()=>{
 const store=new KnowledgeStore('state-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([]);const next=appendTurn(emptyDialogue(),{id:'turn-one',user:'Original'});
  const saving=store.compareState('dialogue',undefined,next);next.turns[0].user='Changed';await saving;
  assert.equal((await store.getState('dialogue')).turns[0].user,'Original');
  const value={enabled:false},set=store.setState('test-setting',value);value.enabled=true;await set;
  assert.equal((await store.getState('test-setting')).enabled,false);
 }finally{store.close();}
});

test('resetting settings cannot replace a stale reviewed snapshot while opening storage',async()=>{
 const store=new KnowledgeStore('reset-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize(initialPreferenceNotes);const current=await store.views(),reviewed=structuredClone(current),stale=reviewed.find(note=>note.id==='settings-models');
  stale.body+='\nChanged elsewhere';const attempt=store.restoreDefaults(reviewed);stale.body=current.find(note=>note.id==='settings-models').body;
  await assert.rejects(attempt,/Settings changed/);assert.deepEqual(await store.views(),current);
  await store.restoreDefaults(current);assert.equal((await store.views()).filter(note=>note.path.startsWith('Settings/')).length,current.filter(note=>note.path.startsWith('Settings/')).length);
 }finally{store.close();}
});

test('trash operation freezes its confirmed target before opening storage',async()=>{
 const store=new KnowledgeStore('trash-target-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([{id:'one',path:'Inbox/one.md',body:'One',version:1,history:[]},{id:'two',path:'Inbox/two.md',body:'Two',version:1,history:[]}]);
  const expectedNotes=await store.views(),action={kind:'delete',target:{kind:'file',value:'one'},expectedNotes,id:'batch-one',label:'one.md'};
  const saving=store.recoverMemory(action,undefined,undefined);action.target.value='two';
  await saving;const notes=await store.all();assert.equal(notes.find(note=>note.id==='one').state,'withdrawn');assert.equal(notes.find(note=>note.id==='two').state,'active');
 }finally{store.close();}
});

test('folder create and rename freeze their conflict-check snapshots',async()=>{
 const store=new KnowledgeStore('folder-snapshot-'+crypto.randomUUID());
 try{
  await store.initialize([{id:'one',path:'Inbox/Old/one.md',body:'One',version:1,history:[]}]);await store.setState('folders',['Inbox/Old']);
  const stale=['Inbox/Stale'],creation=store.createFolder('Inbox/New',stale);stale[0]='Inbox/Old';await assert.rejects(creation,/changed/i);
  const notes=await store.views(),folders=await store.getState('folders'),renaming=store.renameFolder('Inbox/Old','New',notes,folders);notes[0].body='Changed';folders.push('Inbox/Other');
  await renaming;assert.equal((await store.views()).find(note=>note.id==='one').path,'Inbox/New/one.md');
 }finally{store.close();}
});
