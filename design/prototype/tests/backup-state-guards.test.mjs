import assert from 'node:assert/strict';
import test from 'node:test';
import {createNote,makeBackup} from '../../../dist/core.js';
import {makeStateBackup,parseStateBackup,planStateRestore,validateState} from '../src/backup-state.ts';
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

test('paged activity reuses checked archived conversations and preserves cross-session identity checks',()=>{
 const now='2026-12-01T00:00:00Z';
 const sessions=['active','past'].map(id=>({id,name:id,createdAt:now,updatedAt:now}));
 let visits=0;
 const archived={id:'archived',get user(){visits++;return 'old question';}};
 const active={id:'latest',user:'new question'};
 const settings=[
  {key:CONVERSATION_SESSIONS_KEY,value:{schema:1,activeId:'active',sessions}},
  {key:'ui-v1-dialogue',value:{schema:1,revision:1,turns:[active]}},
  {key:conversationDialogueKey('past'),value:{schema:1,revision:1,turns:[archived]}}
 ];
 const item=finishActivity(startActivity('knowledge.answer',{}),{output:{ok:true}});
 const turnId=archived.id;
 const runs=[
  {key:turnActivityMetaKey(turnId),value:{schema:1,type:'turn-activity-meta',turnId,count:1}},
  {key:turnActivityPageKey(turnId,0),value:{schema:1,type:'turn-activity-page',turnId,page:0,items:[item]}},
  {key:turnActivityIndexKey(turnId,item.id),value:{schema:1,type:'turn-activity-index',turnId,id:item.id,page:0}}
 ];
 validateState({notes:[],settings,runs:[]});
 const baseline=visits;visits=0;
 validateState({notes:[],settings,runs});
 assert.ok(baseline>0);
 assert.equal(visits,baseline,'activity pages must not cause another pass over message content');
 archived.activity=[item];
 assert.throws(()=>validateState({notes:[],settings,runs}),/Duplicate activity identity/);
 delete archived.activity;
 active.id=archived.id;
 assert.throws(()=>validateState({notes:[],settings,runs}),/Conversation turn identity is duplicated/);
 active.id='latest';archived.id='different-turn';
 assert.throws(()=>validateState({notes:[],settings,runs}),/Activity turn unavailable/);
});
