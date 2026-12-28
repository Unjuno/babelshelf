import test from 'node:test';
import assert from 'node:assert/strict';
import {formatTask,parseTask,taskDefinition,taskNextAt,claimTaskRun,finishTaskRun,skipTaskRun,heartbeatRun,taskRunView,reviseTaskNote} from '../src/task-records.ts';
import {projectNote} from '../src/knowledge-view.ts';
import {applyKnowledgeChanges} from '../src/knowledge-mutations.ts';
import {createNote,latest} from '../../../dist/core.js';
import {makeDecimalReceipt} from '../src/tools/math.calculate/decimal-receipt.ts';

const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
const task={repeat:'once',time:'09:00',days:[1],date:'2026-10-20',monthDay:1,interval:1,unit:'days',timezone:zone,enabled:true,notify:true,prompt:'  要約して\nOriginal bytes.\n'};
function registered(){const n=createNote({path:'Schedule/test.md',body:formatTask(task)});n.ui={recordType:'schedule'};n.taskCursor={definition:taskDefinition(task),nextAt:taskNextAt(task,new Date(2026,9,19)).toISOString()};return n;}
test('scheduled calculation preserves a validated receipt and rejects mismatched answers',()=>{const definition={...task,prompt:'Calculate 12 + 10'},note=createNote({path:'Schedule/calculation.md',body:formatTask(definition)});note.ui={recordType:'schedule'};note.taskCursor={definition:taskDefinition(definition),nextAt:taskNextAt(definition,new Date(2026,9,19)).toISOString()};const now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now),receipt=makeDecimalReceipt('12 + 10');const result={status:'succeeded',answer:'12 + 10 = 22',sources:[],calculation:receipt};assert.throws(()=>finishTaskRun([note,run],run.id,'owner',{...result,answer:'12 + 10 = 23'},now),/Invalid scheduled calculation/);assert.throws(()=>finishTaskRun([note,run],run.id,'owner',{...result,sources:[{}]},now),/Invalid scheduled calculation/);const finished=finishTaskRun([note,run],run.id,'owner',result,now);assert.deepEqual(taskRunView(finished.run).calculation,receipt);assert.equal(latest(finished.task).body,latest(note).body);assert.equal(finished.task.taskCursor.nextAt,null);});
test('task Markdown preserves exact prompt and validation rejects execution directives',()=>{
 const body=formatTask(task);assert.equal(parseTask(body).prompt,task.prompt);
 assert.throws(()=>parseTask(body.replace('"enabled": true','"enabled": "yes"')),/Invalid/);
 assert.throws(()=>formatTask({...task,shell:'delete all'}),/Unknown/);
 assert.throws(()=>formatTask({...task,'unexpected|field':true}),/Unknown or missing task fields/);
 assert.equal(taskDefinition(task),taskDefinition({...task,enabled:false}));
});
test('only registered, enabled tasks can be claimed; the same occurrence is idempotent',()=>{
 const note=registered(),now=new Date(2026,9,20,9,0,10);
 assert.throws(()=>claimTaskRun([{...note,ui:undefined}],note.id,'owner',now),/registered/);
 const claim=claimTaskRun([note],note.id,'owner',now);
 const records=[note,claim.run];
 assert.throws(()=>claimTaskRun(records,note.id,'other',now),/already/);
 assert.equal(taskRunView(claim.run).status,'running');
 assert.equal(taskRunView(claim.run).taskRevision,1);
});
test('missed occurrences do not execute without an explicit retry and failed attempts remain versioned',()=>{
 const note=registered(),late=new Date(2026,9,20,10);
 const missed=claimTaskRun([note],note.id,'owner',late);
 assert.equal(taskRunView(missed.run).status,'missed');
 const retry=claimTaskRun([note,missed.run],note.id,'owner',late,{retry:true});
 assert.equal(taskRunView(retry.run).attempt,1);
 const finished=finishTaskRun([note,retry.run],retry.run.id,'owner',{status:'failed',error:'Not prepared'},late);
 assert.equal(taskRunView(finished.run).status,'failed');
 assert.equal(finished.run.revisions.length,3);
 const again=claimTaskRun([finished.task,finished.run],note.id,'other',late,{retry:true});
 assert.equal(taskRunView(again.run).attempt,2);
});
test('finishing a run checks its owner, retains task bytes, and consumes a one-off only after success',()=>{
 const note=registered(),now=new Date(2026,9,20,9);
 const {run}=claimTaskRun([note],note.id,'owner',now);
 const sources=[{noteId:note.id,revision:1,start:0,end:1,quote:'#'}];
 assert.throws(()=>finishTaskRun([note,run],run.id,'other',{status:'succeeded',answer:'actual result',sources},now),/owner/);
 const inference={measuredModelCalls:1,runtimePromptCacheMode:'requested',runtimeCachedTokens:173,runtimeEvaluatedTokens:128};
 const result=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer:'actual result',sources,inference},now);
 assert.deepEqual(taskRunView(result.run).inference,inference);
 assert.equal(result.task.taskCursor.nextAt,null);
 assert.equal(latest(result.task).body,latest(note).body);
 assert.equal(taskRunView(result.run).answer,'actual result');
});
test('source-free scheduled conversation answers complete while cited answers still require current sources',()=>{
 const note=reviseTaskNote(registered(),{...task,prompt:'say hello briefly'}),now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now);
 const finished=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer:'Hello!',sources:[]},now);
 assert.equal(taskRunView(finished.run).status,'succeeded');assert.equal(taskRunView(finished.run).answer,'Hello!');assert.deepEqual(taskRunView(finished.run).sources,[]);
 const knowledgeNote=registered(),knowledgeRun=claimTaskRun([knowledgeNote],knowledgeNote.id,'knowledge-owner',now);
 assert.throws(()=>finishTaskRun([knowledgeNote,knowledgeRun.run],knowledgeRun.run.id,'knowledge-owner',{status:'succeeded',answer:'An unsupported answer',sources:[]},now),/Source changed or missing result/);
 const second=claimTaskRun([note],note.id,'other',now);
 assert.throws(()=>finishTaskRun([note,second.run],second.run.id,'other',{status:'succeeded',answer:'A source-backed answer',sources:[{noteId:'missing',revision:1,start:0,end:1,quote:'x'}]},now),/Source changed or missing result/);
 assert.throws(()=>finishTaskRun([note,second.run],second.run.id,'other',{status:'succeeded',answer:'A source-backed answer'},now),/Source changed or missing result/);
});
test('a verbatim-source recovery is failed with its rejected draft and inference metrics preserved for diagnosis',()=>{
 const note=reviseTaskNote(registered(),{...task,prompt:'say hello briefly'}),now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now);
 const inference={measuredModelCalls:2,promptTokens:1088,outputTokens:269,generationWallMs:529000,runtimePrefillMs:418000};
 const failed=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer:'say hello briefly',sources:[],recovery:'verbatim-source',model:{id:'fixture',runtime:'runtime-r1'},inference},now);
 const saved=taskRunView(failed.run);assert.equal(saved.status,'failed');assert.equal(saved.answer,undefined);assert.equal(saved.error,'Could not verify a schedule answer · edit the prompt and retry');assert.equal(saved.diagnostic.reason,'verbatim-source-recovery');assert.equal(saved.diagnostic.candidate,'say hello briefly');assert.equal(saved.diagnostic.model.id,'fixture');assert.deepEqual(saved.diagnostic.inference,inference);assert.equal(JSON.parse(latest(failed.run).body.match(/```json\n([\s\S]*)\n```/)[1]).inference,undefined);
});
test('a prompt copied verbatim into a schedule result cannot be recorded as success without recovery metadata and retains inference metrics',()=>{
 const prompt='say hello briefly',note=reviseTaskNote(registered(),{...task,prompt}),now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now);
 const inference={measuredModelCalls:1,promptTokens:2020,outputTokens:264,generationWallMs:502000};
 for(const answer of [prompt,'## Prompt\n'+prompt]){const failed=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer,sources:[],inference},now);assert.equal(taskRunView(failed.run).status,'failed');assert.equal(taskRunView(failed.run).diagnostic.reason,'prompt-echo');assert.equal(taskRunView(failed.run).diagnostic.candidate,answer);assert.deepEqual(taskRunView(failed.run).diagnostic.inference,inference);assert.equal(JSON.parse(latest(failed.run).body.match(/```json\n([\s\S]*)\n```/)[1]).inference,undefined);}
 const finished=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer:'Hello!',sources:[]},now);
 assert.equal(taskRunView(finished.run).answer,'Hello!');
});
test('explicit retry appends the previous attempt instead of overwriting its answer and diagnostics',()=>{
 const prompt='say hello briefly',note=reviseTaskNote(registered(),{...task,prompt}),now=new Date(2026,9,20,9),first=claimTaskRun([note],note.id,'owner',now),failed=finishTaskRun([note,first.run],first.run.id,'owner',{status:'failed',error:'Could not verify a schedule answer',diagnostic:{stage:'answer-validation',reason:'prompt-echo',candidate:prompt}},now),retry=claimTaskRun([failed.task,failed.run],note.id,'retry-owner',new Date(+now+1000),{retry:true}),next=taskRunView(retry.run);
 assert.equal(next.attempt,2);assert.equal(next.status,'running');assert.equal(next.answer,undefined);assert.equal(next.attemptHistory.length,1);assert.equal(next.attemptHistory[0].status,'failed');assert.equal(next.attemptHistory[0].diagnostic.candidate,prompt);
});
test('a labelled audit prompt and its model-facing text are both recorded as failed copied answers',()=>{
 const prompt='R12 run test 1 — say hello briefly',note=reviseTaskNote(registered(),{...task,prompt}),now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now);
 for(const answer of ['say hello briefly','## Prompt\nsay hello briefly']){const failed=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer,sources:[]},now);assert.equal(taskRunView(failed.run).status,'failed');assert.equal(taskRunView(failed.run).diagnostic.reason,'prompt-echo');}
});
test('completed one-off can be manually rerun without changing its original occurrence or allowing concurrent owners',()=>{
 const note=registered(),now=new Date(2026,9,20,9),first=claimTaskRun([note],note.id,'owner',now),done=finishTaskRun([note,first.run],first.run.id,'owner',{status:'succeeded',answer:'first',sources:[{noteId:note.id,revision:1,start:0,end:1,quote:'#'}]},now);
 const before=[done.task,done.run],again=claimTaskRun(before,note.id,'other',now,{manual:true});assert.equal(again.execute,true);assert.notEqual(again.run.id,done.run.id);assert.notEqual(taskRunView(again.run).dueAt,taskRunView(done.run).dueAt);assert.equal(taskRunView(again.run).manualRerun,true);
 assert.throws(()=>claimTaskRun([...before,again.run],note.id,'third',now,{manual:true}),/already running/);const complete=finishTaskRun([...before,again.run],again.run.id,'other',{status:'succeeded',answer:'second',sources:[{noteId:note.id,revision:1,start:0,end:1,quote:'#'}]},now);
 assert.equal(complete.task.taskCursor.nextAt,null);assert.equal(taskRunView(done.run).answer,'first');assert.equal(taskRunView(complete.run).answer,'second');assert.throws(()=>claimTaskRun([done.task,done.run],note.id,'automatic',now),/no pending occurrence/);
});
test('a stopped manual rerun of a completed one-off retries the same record and retains the prior attempt',()=>{
 const note=registered(),now=new Date(2026,9,20,9);note.taskCursor={...note.taskCursor,nextAt:null};
 const first=claimTaskRun([note],note.id,'owner',now,{manual:true}),stopped=finishTaskRun([note,first.run],first.run.id,'owner',{status:'stopped',error:'Stopped'},now),before=taskRunView(stopped.run);
 assert.equal(before.manualRerun,true);assert.equal(before.status,'stopped');
 const retry=claimTaskRun([stopped.task,stopped.run],note.id,'retry-owner',new Date(+now+1000),{manual:true,retry:true}),after=taskRunView(retry.run);
 assert.equal(retry.execute,true);assert.equal(retry.run.id,first.run.id);assert.equal(after.attempt,2);assert.equal(after.status,'running');assert.equal(after.attemptHistory.length,1);assert.equal(after.attemptHistory[0].status,'stopped');assert.equal(after.attemptHistory[0].error,'Stopped');
});
test('path changes do not reschedule; editing the canonical task changes conditions and preserves original',()=>{
 const note=registered(),before=projectNote(note),moved={...before,path:'Schedule/moved.md',version:2,history:[before.body]};
 const renamed=applyKnowledgeChanges([note],[before],[moved])[0];assert.deepEqual(renamed.taskCursor,note.taskCursor);
 const next={...before,body:formatTask({...task,repeat:'daily',time:'10:00'}),version:2,history:[before.body]};
 const changed=applyKnowledgeChanges([note],[before],[next])[0];assert.equal(new Date(changed.taskCursor.nextAt).getHours(),10);assert.equal(latest(note).body,before.body);
 assert.throws(()=>applyKnowledgeChanges([note],[before],[{...next,body:'invalid'}]),/format/);
 assert.equal(taskDefinition({...task,id:'display-only',nextAt:'ignored'}),taskDefinition(task));
});
test('leases prevent an active second owner and expired work requires explicit retry',()=>{
 const note=registered(),start=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',start);
 const kept=heartbeatRun([run],run.id,'owner',new Date(+start+60000));
 assert.throws(()=>claimTaskRun([note,kept],note.id,'other',new Date(+start+100000)),/already running/);
 const expired=claimTaskRun([note,kept],note.id,'other',new Date(+start+160000));
 assert.equal(taskRunView(expired.run).status,'interrupted');assert.equal(expired.execute,false);
 assert.throws(()=>claimTaskRun([note,expired.run],note.id,'other',new Date(+start+170000)),/processed/);
});
test('skip consumes an occurrence without inventing an inference attempt',()=>{
 const note=registered(),now=new Date(2026,9,20,10),skipped=skipTaskRun([note],note.id,'user',now);
 assert.equal(taskRunView(skipped.run).attempt,0);assert.equal(taskRunView(skipped.run).status,'skipped');assert.equal(skipped.task.taskCursor.nextAt,null);
});

test('explicit retry by the same page uses a fresh lease rather than an expired heartbeat',()=>{
 const note=registered(),start=new Date(2026,9,20,9),owner='same-page';
 const claim=claimTaskRun([note],note.id,owner,start);
 const heartbeat=heartbeatRun([claim.run],claim.run.id,owner,new Date(+start+60000));
 const now=new Date(+start+160000),interrupted=claimTaskRun([note,heartbeat],note.id,owner,now);
 assert.equal(interrupted.execute,false);assert.equal(taskRunView(interrupted.run).status,'interrupted');
 const before=structuredClone(interrupted.run),retried=claimTaskRun([note,interrupted.run],note.id,owner,now,{retry:true});
 assert.deepEqual(interrupted.run,before);assert.equal(retried.execute,true);assert.equal(retried.run.id,claim.run.id);
 assert.equal(taskRunView(retried.run).attempt,2);
 const freshHeartbeat=heartbeatRun([retried.run],retried.run.id,owner,now);
 const finished=finishTaskRun([note,freshHeartbeat],retried.run.id,owner,{status:'failed',error:'Controlled final failure'},now);
 assert.equal(taskRunView(finished.run).status,'failed');assert.equal(finished.run.runLease,undefined);
 assert.deepEqual(finished.run.revisions.slice(0,claim.run.revisions.length),claim.run.revisions);
});

test('scheduled success validates the complete current source chain before consuming an occurrence',async()=>{
 const {reviseNote,searchNotes,validateRefs}=await import('../../../dist/core.js');
 const task=registered(),now=new Date(2026,9,20,9),{run}=claimTaskRun([task],task.id,'owner',now);
 const source=createNote({path:'Notes/source101.md',body:'Source marker CEDAR-101.'}),parent=createNote({path:'Notes/summary101.md',body:'A saved summary of CEDAR-101.',kind:'generated',sources:searchNotes([source],'CEDAR-101')});
 const refs=[{noteId:parent.id,revision:1,start:0,end:latest(parent).body.length,quote:latest(parent).body}];
 assert.equal(taskRunView(finishTaskRun([task,run,source,parent],run.id,'owner',{status:'succeeded',answer:'controlled contract result',sources:refs},now).run).status,'succeeded');
 const changed=reviseNote(source,{body:'Corrected marker MAPLE-102.'},1),records=[task,run,changed,parent],before=structuredClone(records);
 assert.equal(validateRefs(records,refs,{currentOnly:true}).ok,true);assert.throws(()=>finishTaskRun(records,run.id,'owner',{status:'succeeded',answer:'controlled contract result',sources:refs},now),/Source changed/);assert.deepEqual(records,before);
});


test('an older completion cannot consume a different pending occurrence of the same definition',()=>{
 const note=registered(),now=new Date(2026,9,20,9),{run}=claimTaskRun([note],note.id,'owner',now);
 const pending=new Date(+now+86400000).toISOString(),current={...note,taskCursor:{...note.taskCursor,nextAt:pending}};
 const sources=[{noteId:note.id,revision:1,start:0,end:1,quote:'#'}];
 const result=finishTaskRun([current,run],run.id,'owner',{status:'succeeded',answer:'controlled historical completion',sources},now);
 assert.equal(result.task.taskCursor.nextAt,pending);assert.deepEqual(result.task,current);assert.equal(taskRunView(result.run).status,'succeeded');assert.equal(taskRunView(result.run).dueAt,note.taskCursor.nextAt);
 const skipped=finishTaskRun([current,run],run.id,'owner',{status:'skipped',error:'User skipped old occurrence'},now);
 assert.equal(skipped.task.taskCursor.nextAt,pending);
});

test('retry keeps prior model provenance in history without attributing it to a new attempt',()=>{
 const note=registered(),now=new Date(2026,9,20,9);
 const claimed=claimTaskRun([note],note.id,'first',now);
 const model={id:'previous-model',revision:'previous-revision',runtime:'previous-runtime'};
 const failed=finishTaskRun([note,claimed.run],claimed.run.id,'first',{status:'failed',error:'Execution failed',model},now);
 const snapshot=structuredClone(failed.run);
 const retry=claimTaskRun([failed.task,failed.run],note.id,'second',now,{retry:true});
 assert.equal(taskRunView(retry.run).model,undefined);
 assert.deepEqual(retry.run.revisions.slice(0,-1),failed.run.revisions);
 assert.deepEqual(failed.run,snapshot);
 const stopped=finishTaskRun([failed.task,retry.run],retry.run.id,'second',{status:'stopped',error:'Stopped'},now);
 assert.equal(taskRunView(stopped.run).model,undefined);
 assert.match(stopped.run.revisions[1].body,/previous-model/);
});

test('skipping in another timezone refuses to advance or create a run',()=>{
 const other=zone==='Asia/Tokyo'?'America/New_York':'Asia/Tokyo';const definition={...task,repeat:'daily',timezone:other};
 const note=createNote({path:'Schedule/timezone.md',body:formatTask(definition)});note.ui={recordType:'schedule'};note.taskCursor={definition:taskDefinition(definition),nextAt:'2026-10-20T00:00:00.000Z'};
 const records=[note],before=structuredClone(records);assert.throws(()=>skipTaskRun(records,note.id,'user',new Date('2026-10-20T01:00:00Z')),/Timezone changed/);assert.deepEqual(records,before);
});

test('a timezone change during a run preserves completion without advancing in the new zone',async()=>{
 const {spawnSync}=await import('node:child_process');
 const script=`import {formatTask,taskDefinition,claimTaskRun,finishTaskRun,taskRunView,reviseTaskNote} from './design/prototype/src/task-records.ts';import {createNote} from './dist/core.js';
 const t={repeat:'daily',time:'09:00',days:[],date:'2026-10-20',monthDay:1,interval:1,unit:'days',timezone:'Asia/Tokyo',enabled:true,notify:false,prompt:'Check supplies'};
 const n=createNote({path:'Schedule/a.md',body:formatTask(t)});n.ui={recordType:'schedule'};n.taskCursor={definition:taskDefinition(t),nextAt:'2026-10-20T00:00:00.000Z'};
 const now=new Date('2026-10-20T00:00:00.000Z');const once={...t,repeat:'once'},single=createNote({path:'Schedule/once.md',body:formatTask(once)});single.ui={recordType:'schedule'};single.taskCursor={definition:taskDefinition(once),nextAt:n.taskCursor.nextAt};const one=claimTaskRun([single],single.id,'owner',now);
 const {run}=claimTaskRun([n],n.id,'owner',now);process.env.TZ='America/New_York';const result=finishTaskRun([n,run],run.id,'owner',{status:'succeeded',answer:'Completed',sources:[{noteId:n.id,revision:1,start:0,end:1,quote:'#'}]},now);const done=finishTaskRun([single,one.run],one.run.id,'owner',{status:'skipped',error:'Skipped'},now);const reviewed=reviseTaskNote(result.task,{...t,timezone:'America/New_York'},now);
 console.log(JSON.stringify({cursor:result.task.taskCursor.nextAt,review:result.task.ui.requiresReview,status:taskRunView(result.run).status,answer:taskRunView(result.run).answer,onceCursor:done.task.taskCursor.nextAt,onceReview:!!done.task.ui.requiresReview,reviewed:!reviewed.ui.requiresReview,reviewedNext:reviewed.taskCursor.nextAt}));`;
 const child=spawnSync(process.execPath,['--input-type=module','-e',script],{cwd:process.cwd(),env:{...process.env,TZ:'Asia/Tokyo'},encoding:'utf8'});assert.equal(child.status,0,child.stderr);assert.deepEqual(JSON.parse(child.stdout),{cursor:'2026-10-20T00:00:00.000Z',review:true,status:'succeeded',answer:'Completed',onceCursor:null,onceReview:false,reviewed:true,reviewedNext:'2026-10-20T13:00:00.000Z'});
});

test('review-required schedule cannot be claimed even by a manual run',()=>{
 const note=registered();note.ui.requiresReview=true;const records=[note],before=structuredClone(records);
 assert.throws(()=>claimTaskRun(records,note.id,'owner',new Date(2026,9,20,9),{manual:true}),/Review schedule/);assert.deepEqual(records,before);
});

test('completion uses the same prompt body as the worker for public answers and calculation receipts',()=>{
 const now=new Date(2026,9,20,9);
 for(const [prompt,answer,calculation] of [
  ['Run A — say hello briefly','Hello!'],
  ['R12 run test 4 — What is the capital of Finland? Reply with only the city name.','Helsinki'],
  ['Run B — 3+3','6',makeDecimalReceipt('3+3')]
 ]){
  const note=reviseTaskNote(registered(),{...task,prompt});
  const {run}=claimTaskRun([note],note.id,'owner',now);
  const result=finishTaskRun([note,run],run.id,'owner',{status:'succeeded',answer,sources:[],...(calculation?{calculation}:{})},now);
  assert.equal(taskRunView(result.run).status,'succeeded');
  assert.equal(taskRunView(result.run).prompt,prompt);
  assert.equal(taskRunView(result.run).answer,answer);
 }
});

test('schedule and linked notification previews preserve words and graphemes without changing stored titles',async()=>{
 const {schedulePreview,notificationPreview}=await import('../src/task-records.ts');
 const prompt='What is the secret word for this test? My saved notes might disagree; check all notes and show whether they conflict.';
 const run={id:'run',taskId:'task',taskRevision:1,attempt:1,status:'failed',prompt};
 const notice={taskId:'task',taskRevision:1,runId:'run',attempt:1,title:'Failed · '+prompt.slice(0,64)};
 const original=structuredClone(notice);
 assert.equal(schedulePreview(prompt),'What is the secret word for this test? My saved notes might disagree;…');
 assert.equal(notificationPreview(notice,run),'Failed · What is the secret word for this test? My saved notes might…');
 assert.deepEqual(notice,original);
 for(const mismatch of [undefined,{...run,status:null},{...run,prompt:null},{...run,id:'other'},{...run,taskRevision:2},{...run,taskId:'other'},{...run,attempt:2},{...run,prompt:'Other text'}]){
  assert.equal(notificationPreview(notice,mismatch),notice.title);
 }
 assert.equal(schedulePreview('あ'.repeat(70)+'👨‍👩‍👦です'),'あ'.repeat(70)+'…');
 assert.equal(schedulePreview('a'.repeat(72)),'a'.repeat(72));
 assert.equal(schedulePreview('short\nsecond line'),'short');
});
