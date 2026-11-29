import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyDialogue,appendTurn} from '../src/conversation.ts';
import {makeDialogueCopyReview} from '../src/dialogue-copy.ts';
import {saveCapturedNote} from '../src/captured-note-workflow.ts';

test('original capture commits directly and acknowledges the exact saved note once',async()=>{
 const dialogue=emptyDialogue(),events=[];let created;
 const result=await saveCapturedNote({turnId:'original-turn',source:null,body:'Meeting notes',sources:[],kind:'original'}, {
  dialogue,
  availablePaths:async()=>({occupied:['Inbox/Meeting notes.md'],withdrawn:[]}),
  commitOriginal:async(make,acknowledge)=>{created=await make();events.push('commit');await acknowledge(created);events.push('acknowledge');return {note:created};},
  stageReview:async()=>{throw Error('Original text must not enter generated review');},
  finishTurn:async(id,value)=>events.push({id,value}),
 });
 assert.equal(result.kind,'saved');assert.notEqual(result.note.path,'Inbox/Meeting notes.md');
 assert.equal(events[0],'commit');assert.equal(events[1].id,'original-turn');assert.equal(events[1].value.status,'Saved · '+created.path);assert.equal(events[2],'acknowledge');
 assert.equal(events[1].value.refs[0].noteId,created.id);assert.equal(events[1].value.refs[0].quote,'Meeting notes');
});

test('generated capture is staged for review and records the exact answer origin',async()=>{
 const dialogue=appendTurn(emptyDialogue(),{id:'answer-turn',user:'What did we decide?',answer:'Move it to Monday.'});let staged,finished;
 const result=await saveCapturedNote({turnId:'answer-turn',source:null,body:'Move it to Monday.',sources:[],kind:'generated'}, {
  dialogue,
  availablePaths:async()=>({occupied:[],withdrawn:[]}),
  commitOriginal:async()=>{throw Error('Generated answer must not auto-save');},
  stageReview:async review=>{staged=structuredClone(review);return review;},
  finishTurn:async(id,value)=>{finished={id,value};},
 });
 assert.equal(result.kind,'review');assert.deepEqual(staged,result.review);
 assert.equal(result.review.turnId,'answer-turn');assert.equal(result.review.note.kind,'generated');
 assert.equal(result.review.note.dialogueCopy.quote,'Move it to Monday.');
 assert.equal(finished.id,'answer-turn');assert.equal(finished.value.status,'Review new note');
});

test('a source-selected original capture remains review-staged with its selected provenance',async()=>{
 const dialogue=appendTurn(emptyDialogue(),{id:'source-turn',user:'Bring water to the meeting.'}),source=makeDialogueCopyReview(dialogue,{target:'history',historyIndex:0,historyPart:'user'});let staged;
 const result=await saveCapturedNote({turnId:'source-turn',source,body:'Bring water to the meeting.',sources:[],kind:'original'}, {
  dialogue,availablePaths:async()=>({occupied:[],withdrawn:[]}),commitOriginal:async()=>{throw Error('Selected text must remain review-staged');},
  stageReview:async review=>{staged=review;return review;},finishTurn:async()=>{},
 });
 assert.equal(result.kind,'review');assert.equal(result.source.source.speaker,'user');assert.deepEqual(staged.note.dialogueCopy,result.review.note.dialogueCopy);
});

test('a changed dialogue source fails before a captured note is staged',async()=>{
 const dialogue=appendTurn(emptyDialogue(),{id:'answer-turn',user:'Question',answer:'Current answer'});let stages=0;
 await assert.rejects(saveCapturedNote({turnId:'answer-turn',source:null,body:'Stale answer',sources:[],kind:'generated'}, {
  dialogue,availablePaths:async()=>({occupied:[],withdrawn:[]}),commitOriginal:async()=>{throw Error('unexpected');},
  stageReview:async review=>{stages++;return review;},finishTurn:async()=>{},
 }),/source changed/i);
 assert.equal(stages,0);
});

test('a concurrent path collision with a withdrawn note gives the recovery action',async()=>{
 let checks=0;
 await assert.rejects(saveCapturedNote({turnId:'original-turn',source:null,body:'Meeting notes',sources:[],kind:'original'}, {
  dialogue:emptyDialogue(),
  availablePaths:async()=>++checks===1?{occupied:[],withdrawn:[]}:{occupied:['Inbox/Meeting notes.md'],withdrawn:['Inbox/Meeting notes.md']},
  commitOriginal:async(create)=>{await create();throw Error('Markdown path conflict');},
  stageReview:async()=>{throw Error('Original text must not enter generated review');},finishTurn:async()=>{},
 }),/Name used by a deleted file · restore it from Trash before reusing this path/);
 assert.equal(checks,2);
});
