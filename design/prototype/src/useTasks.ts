import {useEffect,useMemo,useRef,useState} from 'react';
import {knowledge} from './knowledge-runtime.ts';
import type {NoteView} from './knowledge-contract';
import {parseTask,taskRunView,noticeView,taskDefinition,schedulePreview,notificationPreview} from './task-records';
import type {NoticeData,Task} from './task-record-contract.ts';
import type {RunData,RunDiagnostic,ScheduledRunOutput} from './task-run-contract';
import {createTaskCancellation} from './task-cancellation';
export type TaskView=Task&{id:string;title:string;version:number;path:string;nextAt?:string|null;requiresReview?:boolean};
export type ExecutionView=RunData&{id:string;version:number;path:string};
export type NotificationView=NoticeData&{id:string;scheduleId:string};
function raw(n:NoteView){return {ui:{recordType:n.recordType},revisions:[{version:n.version,body:n.body}]};}
export function taskViews(notes:NoteView[]){
 const tasks:TaskView[]=[],executions:ExecutionView[]=[],notifications:NotificationView[]=[],errors:string[]=[];
 for(const n of notes)try{
  if(n.recordType==='schedule'){const task=parseTask(n.body);tasks.push({...task,enabled:task.enabled&&!(task.repeat==='once'&&n.nextAt===null),id:n.id,title:schedulePreview(task.prompt),version:n.version,path:n.path,nextAt:n.nextAt,requiresReview:n.requiresReview});}
  else if(n.recordType==='execution')executions.push({...taskRunView(raw(n)),id:n.id,path:n.path,version:n.version});
  else if(n.recordType==='notification'){const notice=noticeView(raw(n));notifications.push({...notice,id:n.id,scheduleId:notice.taskId});}
 }catch(e){errors.push(n.path+' · '+(e as Error).message);}
 if(notifications.length){
  const byRun=new Map(executions.map(run=>[run.id,run]));
  for(const notice of notifications)notice.title=notificationPreview(notice,byRun.get(notice.runId));
 }
 executions.sort((a,b)=>b.startedAt.localeCompare(a.startedAt));notifications.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));return {tasks,executions,notifications,errors};
}
export function useTasks(notes:NoteView[],ready:boolean,blocked:boolean|(()=>boolean),refresh:()=>Promise<NoteView[]>,execute:(prompt:string,signal:AbortSignal)=>Promise<ScheduledRunOutput>,stopInference:()=>void=()=>{}){
 const views=useMemo(()=>taskViews(notes),[notes]),[active,setActive]=useState<string|null>(null),[activeStartedAt,setActiveStartedAt]=useState<number|null>(null),[stopping,setStopping]=useState(false),[finishing,setFinishing]=useState(false),[error,setError]=useState(''),[pollError,setPollError]=useState(''),[saving,setSaving]=useState(false),[runCooldown,setRunCooldown]=useState(false),savingLock=useRef(false),owner=useRef(crypto.randomUUID()),locked=useRef(false),manualRunGuard=useRef(false),runCooldownTimer=useRef<ReturnType<typeof setTimeout>|null>(null),cancellation=useRef<ReturnType<typeof createTaskCancellation>|null>(null);
 const latest=useRef({views,blocked,refresh,execute,stopInference});latest.current={views,blocked,refresh,execute,stopInference};
 const isBlocked=()=>typeof latest.current.blocked==='function'?latest.current.blocked():latest.current.blocked;
 async function run(id:string,retry=false,manual=true){
  if(locked.current||isBlocked())throw Error('Model busy');locked.current=true;setActive(id);setActiveStartedAt(Date.now());setStopping(false);setFinishing(false);setError('');const control=createTaskCancellation(latest.current.stopInference);cancellation.current=control;let runId:string|undefined,heartbeat:ReturnType<typeof setInterval>|undefined,heartbeatActive=true;
  const stopHeartbeat=()=>{heartbeatActive=false;if(heartbeat){clearInterval(heartbeat);heartbeat=undefined;}};
  try{
   const claim=await knowledge.claimRun(id,owner.current,{retry,manual});if(!claim.execute)return;
   runId=claim.run.id;heartbeat=setInterval(()=>{knowledge.heartbeat(runId!,owner.current).catch(e=>{if(heartbeatActive)setError(e.message);});},20000);
   let output:ScheduledRunOutput|undefined,runError:unknown,hasError=false;
   try{await latest.current.refresh();control.check();output=await latest.current.execute(taskRunView(claim.run).prompt,control.signal);control.check();if(!control.claimCompletion())throw Error('Stopped');}
   catch(e){hasError=true;runError=e;}
   stopHeartbeat();
   if(!hasError){
    setFinishing(true);
    try{await knowledge.finishRun(runId!,owner.current,{status:'succeeded',...output!});}
    catch(e){if(manual)setError((e as Error).message);throw e;}
   }else{
    const message=(runError as Error).message,diagnostic=(runError&&typeof runError==='object'&&'diagnostic'in runError?(runError as {diagnostic?:RunData['diagnostic']}).diagnostic:undefined);
    try{await knowledge.finishRun(runId!,owner.current,{status:message==='Stopped'?'stopped':'failed',error:message,...(diagnostic?{diagnostic}:{})});}catch{}
    if(manual&&message!=='Stopped')setError(message);
   }
  }finally{stopHeartbeat();if(cancellation.current===control)cancellation.current=null;locked.current=false;setActive(null);setActiveStartedAt(null);setStopping(false);setFinishing(false);await latest.current.refresh();}
 }
 async function runManually(id:string,retry=false){
  if(manualRunGuard.current||runCooldown)throw Error('Run already started');
  if(locked.current||isBlocked())throw Error('Model busy');
  if(runCooldownTimer.current)clearTimeout(runCooldownTimer.current);
  manualRunGuard.current=true;setRunCooldown(true);
  try{await run(id,retry,true);}
  finally{runCooldownTimer.current=setTimeout(()=>{runCooldownTimer.current=null;manualRunGuard.current=false;setRunCooldown(false);},600);}
 }
 function cancelRunCooldown(){
  if(runCooldownTimer.current)clearTimeout(runCooldownTimer.current);
  runCooldownTimer.current=null;manualRunGuard.current=false;setRunCooldown(false);
 }
 useEffect(()=>()=>{if(runCooldownTimer.current)clearTimeout(runCooldownTimer.current);},[]);
 function stop(){const current=cancellation.current;if(!current||current.signal.aborted)return;try{if(current.stop())setStopping(true);}catch(error){setStopping(true);setError((error as Error).message);}}
 async function skip(id:string){await knowledge.skipRun(id,owner.current);await latest.current.refresh();}
 async function save(task:Task,id?:string,expected?:number,creationId?:string){if(savingLock.current)throw Error('Saving');savingLock.current=true;setSaving(true);try{const note=await knowledge.putTask(task,id,expected,creationId);try{await latest.current.refresh();return {note,refreshError:null};}catch(e){return {note,refreshError:e as Error};}}finally{savingLock.current=false;setSaving(false);}}
 async function read(id:string){await knowledge.readNotification(id);await latest.current.refresh();}
 useEffect(()=>{if(!ready)return;let stopped=false,polling=false;
  const poll=async()=>{if(stopped||polling||document.visibilityState!=='visible'||locked.current||isBlocked())return;
   polling=true;
   try{const fresh=taskViews(await latest.current.refresh()),timezone=Intl.DateTimeFormat().resolvedOptions().timeZone;setPollError('');const due=fresh.tasks.filter(t=>t.enabled&&!t.requiresReview&&t.timezone===timezone&&t.nextAt&&new Date(t.nextAt)<=new Date()&&!fresh.executions.some(r=>r.taskId===t.id&&r.definition===taskDefinition(t)&&r.dueAt===t.nextAt&&r.status!=='running'));
    for(const task of due){if(stopped||document.visibilityState!=='visible'||locked.current||isBlocked())break;
     try{await run(task.id,false,false);break;}catch(error){
      // A different tab can own a still-live occurrence. The atomic claim
      // checks its current heartbeat; try the next due task without changing it.
      if((error as Error).message==='Occurrence already running')continue;throw error;
     }
    }
   }catch(e){const message=(e as Error).message;if(!/already|not due|disabled|Timezone changed|Model busy/.test(message))setPollError(message);}
   finally{polling=false;}
  };
  const timer=setInterval(poll,15000);const resume=()=>{if(document.visibilityState==='visible')void poll();};document.addEventListener('visibilitychange',resume);void poll();
  return()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',resume);};
 },[ready]);
 return {...views,get busy(){return locked.current;},active,activeStartedAt,stopping,finishing,error:error||pollError,saving,runCooldown,run,runManually,cancelRunCooldown,skip,stop,save,read,dismissError:()=>{setError('');setPollError('');}};
}
