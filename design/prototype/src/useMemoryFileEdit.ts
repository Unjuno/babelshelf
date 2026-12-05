import {useRef,useState} from 'react';
import type {NoteView} from './knowledge-contract.ts';

type EditableFile=Pick<NoteView,'id'|'version'|'path'|'body'>;
type EditSession={editing:boolean;saving:boolean}&Omit<EditableFile,'version'>&{expectedVersion:number};

/** Owns one existing-file edit session, its dirty baseline and version-checked save. */
export function useMemoryFileEdit(){
 const [session,setSession]=useState<EditSession>({editing:false,saving:false,id:'',expectedVersion:0,path:'',body:''});
 const baseline=useRef<{path:string;body:string}|null>(null),saving=useRef(false);

 function begin(file:EditableFile,body=file.body){
  baseline.current={path:file.path,body:file.body};
  setSession({editing:true,saving:false,id:file.id,expectedVersion:file.version,path:file.path,body});
 }
 function close(){setSession(current=>({...current,editing:false}));}
 function isDirty(){return session.editing&&(!baseline.current||session.path!==baseline.current.path||session.body!==baseline.current.body);}

 async function save<T>(currentVersion:number,ops:{flush:()=>Promise<void>;commit:(file:EditableFile)=>Promise<T>;refresh:()=>Promise<void>}):Promise<{value:T;refreshError?:Error}|undefined>{
  if(!session.editing||saving.current)return;
  if(currentVersion!==session.expectedVersion)throw Error('Version conflict · reopen editor');
  saving.current=true;setSession(value=>({...value,saving:true}));
  try{
   await ops.flush();
   const value=await ops.commit({id:session.id,version:session.expectedVersion,path:session.path.trim(),body:session.body});
   close();
   try{await ops.refresh();return {value};}catch(error){return {value,refreshError:error as Error};}
  }finally{saving.current=false;setSession(value=>({...value,saving:false}));}
 }

 return {editing:session.editing,saving:session.saving,id:session.id,expectedVersion:session.expectedVersion,path:session.path,body:session.body,setPath:(path:string)=>setSession(value=>({...value,path})),setBody:(body:string)=>setSession(value=>({...value,body})),begin,close,isDirty,isSaving:()=>saving.current,save};
}
