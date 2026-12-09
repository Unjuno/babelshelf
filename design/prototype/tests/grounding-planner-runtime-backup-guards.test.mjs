import test from 'node:test';
import assert from 'node:assert/strict';
import {createNote} from '../../../dist/core.js';
import {groundedAnswer} from '../src/grounded-answer.ts';
import {planDialogue} from '../src/dialogue-planner.ts';
import {makeStateBackup,parseStateBackup,planStateRestore,validateState} from '../src/backup-state.ts';
import {createTaskNote,taskDefinition} from '../src/task-records.ts';

const manifest={contextTokens:8192,maxOutputTokens:8192,models:[{id:'test',revision:'fixture'}],runtime:{revision:'fixture'}};

test('groundedAnswer aligns conflictSources with eligibleHits when an ineligible hit precedes conflicting refs',async()=>{
 const ineligibleNote=createNote({path:'Notes/draft.md',body:'The launch code is GAMMA.'});
 const noteA=createNote({path:'Notes/code-a.md',body:'The launch code is ALPHA.'});
 const noteB=createNote({path:'Notes/code-b.md',body:'The launch code is BRAVO.'});
 const allNotes=[ineligibleNote,noteA,noteB];
 const store={all:async()=>allNotes};
 const engine={manifest,count:async()=>({prompt_tokens:100}),generate:async()=>{throw Error('Unexpected generation');}};
 const refIneligible={noteId:ineligibleNote.id,revision:1,start:0,end:ineligibleNote.revisions[0].body.length,quote:ineligibleNote.revisions[0].body,groundingEligible:false};
 const refA={noteId:noteA.id,revision:1,start:0,end:noteA.revisions[0].body.length,quote:noteA.revisions[0].body};
 const refB={noteId:noteB.id,revision:1,start:0,end:noteB.revisions[0].body.length,quote:noteB.revisions[0].body};

 const res=await groundedAnswer(
  {store,engine},
  {
   model:'test',
   question:'What is the launch code?',
   mode:'answer',
   scope:{kind:'knowledge'},
   context:{summary:'',recent:[],refs:[],turnCount:0},
   reply:{answer:'ALPHA',sources:[refA]},
   toolEvidence:{used:true,refs:[refIneligible,refA,refB],memoryUsed:true,webSnapshots:[]},
  }
 );
 assert.equal(res.status,'insufficient_evidence');
 assert.equal(res.checkedSources?.length,2);
 assert.deepEqual(res.conflictSources?.map(r=>r.noteId).sort(),[noteA.id,noteB.id].sort());

 const insufficientRes=await groundedAnswer(
  {store,engine},
  {
   model:'test',
   question:'What is the launch code?',
   mode:'answer',
   scope:{kind:'knowledge'},
   context:{summary:'',recent:[],refs:[],turnCount:0},
   reply:{status:'insufficient_evidence',answer:'The notes disagree.',sources:[]},
   toolEvidence:{used:true,refs:[refIneligible,refA,refB],memoryUsed:true,webSnapshots:[]},
  }
 );
 assert.equal(insufficientRes.status,'insufficient_evidence');
 assert.deepEqual(insufficientRes.conflictSources?.map(r=>r.noteId).sort(),[noteA.id,noteB.id].sort());
});

test('planDialogue rejects out-of-range historyIndex when context.turnCount is omitted',async()=>{
 const engine={
  plannerProtocol:'native-tool-calls',
  manifest,
  count:async()=>({prompt_tokens:200}),
  generate:async()=>({text:JSON.stringify({action:'recall',target:'history',historyIndex:5,historyPart:'user',query:''}),finishReason:'stop'}),
 };
 await assert.rejects(
  planDialogue(
   engine,
   'What did I ask earlier?',
   {summary:'',recent:[{id:'t1',user:'Earlier question',answer:'Earlier answer'}],refs:[]},
   []
  ),
  /Invalid model action/
 );
});

test('runCustomToolSource releases capability slot before posting capability-result or capability-error',async()=>{
 const prevWorker=globalThis.Worker;
 try{
  class ChainingWorker{
   constructor(){this.sent=[];this.terminated=false;}
   postMessage(message){
    this.sent.push(message);
    if(message.type==='run'){
     queueMicrotask(()=>{
      this.onmessage?.({data:{type:'running'}});
      // Fill both concurrent capability slots (maxConcurrentCapabilityCalls = 2).
      this.onmessage?.({data:{type:'capability',requestId:1,capability:'time.now',query:''}});
      this.onmessage?.({data:{type:'capability',requestId:2,capability:'time.now',query:''}});
     });
     return;
    }
    if((message.type==='capability-result'||message.type==='capability-error')&&message.requestId===1){
     // Synchronously issue a 3rd capability request upon receiving the 1st response.
     this.onmessage?.({data:{type:'capability',requestId:3,capability:'time.now',query:''}});
    }
    if(message.type==='capability-result'&&message.requestId===3){
     this.onmessage?.({data:{type:'result',value:{chained:true}}});
    }
   }
   terminate(){this.terminated=true;}
  }
  globalThis.Worker=ChainingWorker;
  const {runCustomToolSource}=await import('../src/custom-tool-runtime.ts');

  const ok=await runCustomToolSource({
   code:'tool',
   input:{},
   capabilities:['time.now'],
   host:{now:()=>'2026-12-09T00:00:00Z'},
  });
  assert.deepEqual(ok,{chained:true});

  let callCount=0;
  const recovered=await runCustomToolSource({
   code:'tool',
   input:{},
   capabilities:['time.now'],
   host:{
    now:()=>{
     callCount++;
     if(callCount===1)throw Error('transient');
     return '2026-12-09T00:00:01Z';
    },
   },
  });
  assert.deepEqual(recovered,{chained:true});
 }finally{
  globalThis.Worker=prevWorker;
 }
});

test('validateState and planStateRestore preserve exact validation with Map-indexed note lookups',async()=>{
 const activeNote=createNote({title:'Active Note',body:'Active body'});
 const withdrawnNote={...createNote({title:'Deleted Note',body:'Deleted body'}),state:'withdrawn'};

 const validState={
  notes:[activeNote,withdrawnNote],
  settings:[{key:'ui-v1-trash',value:[{id:'b1',label:'Batch',notes:[{id:withdrawnNote.id}],folders:[]}]}],
  runs:[],
 };
 assert.doesNotThrow(()=>validateState(validState));

 const invalidTrashState={
  notes:[activeNote],
  settings:[{key:'ui-v1-trash',value:[{id:'b1',label:'Batch',notes:[{id:activeNote.id}],folders:[]}]}],
  runs:[],
 };
 assert.throws(()=>validateState(invalidTrashState),/Recovery target unavailable/);

 const task={
  repeat:'daily',
  time:'09:00',
  days:[],
  date:'2026-12-09',
  monthDay:1,
  interval:1,
  unit:'days',
  timezone:'UTC',
  enabled:true,
  notify:false,
  prompt:'Check status',
 };
 const scheduleNote=createTaskNote([],task,'11111111-1111-4111-8111-111111111111',new Date('2026-12-09T00:00:00Z'));
 const runData={
  taskId:scheduleNote.id,
  taskRevision:1,
  prompt:task.prompt,
  definition:taskDefinition(task),
  dueAt:'2026-12-09T09:00:00.000Z',
  startedAt:'2026-12-09T09:00:01.000Z',
  finishedAt:'2026-12-09T09:00:02.000Z',
  status:'succeeded',
  answer:'All clear.',
  sources:[],
 };
 const execNote={
  ...createNote({
   path:'Schedule/Runs/2026-12-09-run-1.md',
   title:'Run 1',
   body:'# Execution\n\n```json\n'+JSON.stringify(runData,null,2)+'\n```\n',
  }),
  ui:{recordType:'execution'},
 };

 const current={notes:[scheduleNote],settings:[],runs:[]};
 const incomingRaw={notes:[scheduleNote,execNote],settings:[],runs:[]};
 const backup=await makeStateBackup(incomingRaw);
 const parsed=await parseStateBackup(JSON.stringify(backup));
 const plan=planStateRestore(current,parsed,'new-only');
 assert.equal(plan.writes?.notes.length,1);
 assert.equal(plan.writes?.notes[0].id,execNote.id);
});
