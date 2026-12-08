import {useEffect,useRef,useState} from 'react';
import type {Dialogue} from './dialogue-contract.ts';
import type {ConversationSessions} from './conversation-sessions.ts';
import type {KnowledgeStore} from './knowledge-store.ts';

type ConversationSessionStore=Pick<KnowledgeStore,'ensureConversationSessions'|'getState'|'createConversation'|'switchConversation'|'renameConversation'|'deleteConversation'>;
type ConversationSessionPorts={
 store:ConversationSessionStore;
 ready:boolean;
 dialogue:()=>Dialogue;
 initialize:(value:Dialogue|undefined)=>void;
 canChange:()=>boolean;
 settleWrites:()=>Promise<void>;
 adopt:(value:Dialogue,resetComposer:boolean)=>void;
 notify:(message:string)=>void;
 setError:(message:string)=>void;
};

/** Owns conversation session loading, serialized changes and session index state. */
export function useConversationSessions(ports:ConversationSessionPorts){
 const latest=useRef(ports);latest.current=ports;
 const lock=useRef(false),[sessions,setSessions]=useState<ConversationSessions|null>(null),[busy,setBusy]=useState(false);

 useEffect(()=>{
  if(!ports.ready)return;
  let alive=true;
  void ports.store.ensureConversationSessions().then(async value=>{
   const dialogue=await ports.store.getState<Dialogue>('dialogue');
   if(!alive)return;
   setSessions(value);latest.current.initialize(dialogue);
  }).catch(error=>{if(alive)latest.current.setError((error as Error).message);});
  return()=>{alive=false;};
 },[ports.ready,ports.store]);

 const canSwitch=!!sessions&&!busy&&ports.canChange();
 async function run(action:()=>Promise<void>){
  if(lock.current)return;
  lock.current=true;setBusy(true);
  try{await action();}
  catch(error){latest.current.notify((error as Error).message);}
  finally{lock.current=false;setBusy(false);}
 }
 async function create(){
  if(!sessions||lock.current)return;
  if(!ports.canChange()){ports.notify('Clear the current draft and remove unsent attachments before changing conversations');return;}
  await run(async()=>{
   await latest.current.settleWrites();
   const next=await latest.current.store.createConversation(crypto.randomUUID(),new Date().toISOString(),sessions,latest.current.dialogue());
   setSessions(next.sessions);latest.current.adopt(next.dialogue,true);latest.current.notify('New conversation created');
  });
 }
 async function switchTo(id:string){
  if(!sessions||lock.current||id===sessions.activeId)return;
  if(!ports.canChange()){ports.notify('Clear the current draft and remove unsent attachments before changing conversations');return;}
  await run(async()=>{
   await latest.current.settleWrites();
   const next=await latest.current.store.switchConversation(id,new Date().toISOString(),sessions,latest.current.dialogue());
   setSessions(next.sessions);latest.current.adopt(next.dialogue,true);latest.current.notify('Conversation opened');
  });
 }
 async function rename(id:string,name:string){
  if(!sessions||lock.current)return;
  await run(async()=>{
   const next=await latest.current.store.renameConversation(id,name,new Date().toISOString(),sessions);
   setSessions(next);latest.current.notify('Conversation renamed');
  });
 }
 async function remove(id:string,replacementId?:string){
  if(!sessions||lock.current)return;
  const active=id===sessions.activeId;
  if(active&&!ports.canChange()){ports.notify('Clear the current draft and remove unsent attachments before deleting this conversation');return;}
  await run(async()=>{
   await latest.current.settleWrites();
   const next=await latest.current.store.deleteConversation(id,replacementId,sessions,latest.current.dialogue(),new Date().toISOString());
   setSessions(next.sessions);
   if(active)latest.current.adopt(next.dialogue,true);
   latest.current.notify('Conversation deleted');
  });
 }

 return {sessions,busy,canSwitch,create,switchTo,rename,remove};
}
