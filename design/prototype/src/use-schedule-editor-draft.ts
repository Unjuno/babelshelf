import {useLayoutEffect,useRef,useState} from 'react';
import {localDate,nextDefaultScheduleDate} from './schedule-time.ts';
import type {Task} from './task-record-contract.ts';
import type {ScheduleEditorPatch,ScheduleEditorSession} from './schedule-editor-contract.ts';
type ScheduleSource=Partial<Task>;

function initialSession():ScheduleEditorSession{return {id:null,prompt:'',repeat:'daily',time:'09:00',notify:true,days:[new Date().getDay()],date:localDate(),monthDay:'1',interval:'1',unit:'days',turnId:null};}
function fieldsKey(session:ScheduleEditorSession){return JSON.stringify([session.id,session.prompt,session.repeat,session.time,session.notify,session.days,session.date,session.monthDay,session.interval,session.unit]);}

/** Owns schedule-editor draft values, edit identity, and unsaved-change tracking. */
export function useScheduleEditorDraft(sheet:string|null){
 const [session,setSession]=useState(initialSession),baseline=useRef(''),previousSheet=useRef<string|null>(null);
 useLayoutEffect(()=>{
  // Returning from Repeat is still the same edit session; do not accept its
  // draft as a new baseline and accidentally discard the user's changes.
  if(sheet==='schedule'&&previousSheet.current!=='schedule-repeat')baseline.current=fieldsKey(session);
  previousSheet.current=sheet;
 },[sheet]);

 function open(source:ScheduleSource|undefined,metadata:{id?:string;expectedVersion?:number;creationId?:string;turnId?:string}){
  const fields=source;
  setSession({
   id:metadata.id??null,expectedVersion:metadata.expectedVersion,creationId:metadata.creationId,
   turnId:metadata.turnId??null,prompt:fields?.prompt??'',repeat:fields?.repeat??'once',time:fields?.time??'09:00',
   notify:fields?.notify??true,days:[...(fields?.days??[new Date().getDay()])],
   date:fields?.date??(fields?localDate():nextDefaultScheduleDate()),monthDay:String(fields?.monthDay??new Date().getDate()),
   interval:String(fields?.interval??1),unit:fields?.unit??'days'
  });
 }
 function update(patch:ScheduleEditorPatch){setSession(current=>({...current,...patch,days:patch.days?[...patch.days]:current.days}));}
 function isDirty(){return (sheet==='schedule'||sheet==='schedule-repeat')&&baseline.current!==fieldsKey(session);}
 function finish(){setSession(current=>({...current,turnId:null,creationId:undefined}));}
 return {session,open,update,isDirty,finish};
}
