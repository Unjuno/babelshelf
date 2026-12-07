import assert from 'node:assert/strict';
import test from 'node:test';
import {createNote,makeBackup} from '../../../dist/core.js';
import {makeStateBackup,parseStateBackup,planStateRestore} from '../src/backup-state.ts';
import {CONVERSATION_SESSIONS_KEY,conversationDialogueKey} from '../src/conversation-sessions.ts';
import {finishActivity,startActivity} from '../src/harness-activity.ts';
import {turnActivityIndexKey,turnActivityMetaKey,turnActivityPageKey} from '../src/turn-activity-pages.ts';

test('parseStateBackup rejects legacy schema-1 backup containing visionText notes',async()=>{
 const note=createNote({title:'Photo',body:'Observed scene'});
 note.visionText={schema:1,model:'lfm2-vl',revision:'rev1',observedAt:new Date().toISOString()};
 const legacy=await makeBackup([note]);
 await assert.rejects(parseStateBackup(JSON.stringify(legacy)),/Originals require state backup/);
});

test('planStateRestore new-only rejects new turn activity when a multi-session conversation key conflicts',async()=>{
 const now=new Date().toISOString();
 const convId='session-alpha';
 const convKey=conversationDialogueKey(convId);
 const sessions={
  schema:1,
  activeId:'active-1',
  sessions:[
   {id:'active-1',name:'Main',createdAt:now,updatedAt:now},
   {id:convId,name:'Alpha',createdAt:now,updatedAt:now},
  ],
 };
 const activeDialogue={schema:1,revision:1,turns:[]};
 const dialogueA={schema:1,revision:1,turns:[{id:'turn-1',user:'question one',createdAt:now,answer:'answer one'}]};
 const dialogueB={schema:1,revision:1,turns:[{id:'turn-1',user:'question two',createdAt:now,answer:'answer two'}]};
 const activity=finishActivity(startActivity('knowledge.answer',{model:'lfm'}),{output:{ok:true}});

 const current={
  notes:[],
  settings:[
   {key:CONVERSATION_SESSIONS_KEY,value:sessions},
   {key:'ui-v1-dialogue',value:activeDialogue},
   {key:convKey,value:dialogueA},
  ],
  runs:[],
 };
 const incomingState={
  notes:[],
  settings:[
   {key:CONVERSATION_SESSIONS_KEY,value:sessions},
   {key:'ui-v1-dialogue',value:activeDialogue},
   {key:convKey,value:dialogueB},
  ],
  runs:[
   {key:turnActivityMetaKey('turn-1'),value:{schema:1,type:'turn-activity-meta',turnId:'turn-1',count:1}},
   {key:turnActivityPageKey('turn-1',0),value:{schema:1,type:'turn-activity-page',turnId:'turn-1',page:0,items:[activity]}},
   {key:turnActivityIndexKey('turn-1',activity.id),value:{schema:1,type:'turn-activity-index',turnId:'turn-1',id:activity.id,page:0}},
  ],
 };
 const backup=await makeStateBackup(incomingState);
 const parsed=await parseStateBackup(JSON.stringify(backup));
 assert.throws(
  ()=>planStateRestore(current,parsed,'new-only'),
  /New activity depends on a conflicting conversation/,
 );
});
