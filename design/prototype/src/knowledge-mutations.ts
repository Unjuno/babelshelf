import {noteSourceMetadata} from './note-provenance.ts';
import {assertDialogueCopySource,validateDialogueCopyRecord} from './dialogue-copy.ts';
import {projectNote} from './knowledge-view.ts';
import type {NoteView} from './knowledge-contract.ts';
import {stateHash} from './backup-hash.ts';
import type {Dialogue} from './dialogue-contract.ts';
import {deletionContents,canRestore} from './memory-trash.ts';
import type {RecoveryBatch,RecoveryAction} from './memory-trash-contract.ts';
import {validateMemoryFilePath,memoryFolderPath,assertMutableFolder,SYSTEM_FOLDERS,isSystemFolder,MAX_FOLDER_DEPTH} from './memory-paths.ts';
import {parsePreference,preferenceGroup} from './preference-records.ts';
import {parseTask,taskDefinition,taskNextAt,taskRunView} from './task-records.ts';
// @ts-expect-error Shared baseline is plain JavaScript.
import {createNote,reviseNote,withdrawNote,latest,checkNotes,validateGroundingRefs} from '../../../dist/core.js';
// @ts-expect-error Shared baseline is plain JavaScript.
import {notePath} from '../../../dist/files.js';

type Canonical=ReturnType<typeof createNote>;
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);

/** Validate and apply a reviewed view diff without performing persistence. */
export function applyKnowledgeChanges(records:Canonical[],before:NoteView[],after:NoteView[],dialogue?:Dialogue):Canonical[]{
 const result=structuredClone(records),oldView=new Map(before.map(n=>[n.id,n])),newView=new Map(after.map(n=>[n.id,n]));
 if(newView.size!==after.length)throw Error('Duplicate ID conflict');
 for(const id of new Set([...oldView.keys(),...newView.keys()])){
  const previous=oldView.get(id),next=newView.get(id);if(equal(previous,next))continue;
  const i=result.findIndex((n:Canonical)=>n.id===id),old=i<0?undefined:result[i];
  if(previous&&(!old||old.state!=='active'||!equal(projectNote(old),previous)))throw Error('Version conflict · reload and retry');
  if(old?.ui?.protected)throw Error('Built-in record is protected');
  if(!next){if(old?.ui?.managed)throw Error('Settings path is protected');if(old?.ui?.recordType==='execution'&&taskRunView(old).status==='running')throw Error('Stop execution before deleting');result[i]=withdrawNote(old,latest(old).version);continue;}
  if(old?.ui?.recordType&&old.ui.recordType!=='schedule'&&old.state==='active')throw Error('Execution and notification content is read only');
  if(old?.ui?.managed){if(next.path!==notePath(old))throw Error('Settings path is protected');parsePreference(preferenceGroup(next.path)!,next.body);}
  if(!old||next.path!==notePath(old))validateMemoryFilePath(next.path);
  if(old){
   if(!equal(old.dialogueCopy,next.dialogueCopy)||!equal(old.dialogueCopyCoverage,next.dialogueCopyCoverage))throw Error('Dialogue copy origin is immutable');
   if(old.state==='active'&&(!previous||next.version!==previous.version+1||!equal(next.history,[...previous.history,previous.body])))throw Error('Invalid revision history');
   if(old.state==='withdrawn'&&['execution','notification'].includes(old.ui?.recordType)&&(next.body!==latest(old).body||next.path!==notePath(old)))throw Error('Restore exact log before changing it');
   const active={...old,state:'active'};delete active.withdrawnAt;
   result[i]=reviseNote(active,{body:next.body,path:next.path},latest(old).version);
   if(old.ui?.recordType==='schedule'){const task=parseTask(next.body),definition=taskDefinition(task);if(old.taskCursor?.definition!==definition)result[i].taskCursor={definition,nextAt:taskNextAt(task).toISOString()};}
  }else{
   if(next.recordType)throw Error('Register through Schedule');
   if(next.version!==1||next.history.length)throw Error('Invalid new revision');
   if(next.kind==='generated'&&(!Array.isArray(next.sources)||!validateGroundingRefs(records,next.sources).ok))throw Error('Source changed · review before saving');
   const managedGroup=preferenceGroup(next.path),managed=managedGroup&&id==='settings-'+managedGroup;
   if(managedGroup&&managed)parsePreference(managedGroup,next.body);
   const created=createNote({title:next.path.split('/').at(-1)!.replace(/\.md$/i,''),body:next.body,path:next.path,kind:next.kind??'original',sources:next.sources??[]});
   const record={...created,id,...(managed?{ui:{managed:true}}:{}),...(next.importedFrom?{importedFrom:next.importedFrom}:{}),...(next.dialogueCopy?{dialogueCopy:structuredClone(next.dialogueCopy)}:{}),...(next.dialogueCopyCoverage?{dialogueCopyCoverage:next.dialogueCopyCoverage}:{})};
   validateDialogueCopyRecord(record);if(record.dialogueCopy)assertDialogueCopySource(dialogue,record.dialogueCopy,record.dialogueCopyCoverage??'complete');result.push(record);
  }
 }
 checkNotes(result);for(const note of result)if(!records.some(old=>old.id===note.id)){
  if(note.kind==='generated'&&!validateGroundingRefs(result,note.sources).ok)throw Error('Source changed · review before saving');
  if(note.dialogueCopy?.speaker==='assistant'){const guards=dialogue?.turns[note.dialogueCopy.turnIndex]?.sourceMetadataGuards??[];try{for(const guard of guards)if(stateHash(noteSourceMetadata(result,guard.noteId,guard.revision))!==guard.snapshot)throw Error('changed');}catch{throw Error('Source changed · review before saving');}}
 }return result;
}

export function planFolderRename(records:Canonical[],storedFolders:string[],from:string,name:string,expected:NoteView[]){
 assertMutableFolder(from);const inside=(path:string)=>path===from||path.startsWith(from+'/');
 const views=records.filter(n=>n.state==='active').map(projectNote),selected=views.filter(n=>inside(n.path)),prior=expected.filter(n=>inside(n.path));
 const ordered=(notes:NoteView[])=>[...notes].sort((a,b)=>a.id.localeCompare(b.id));
 if(!equal(ordered(selected),ordered(prior)))throw Error('Folder changed · reopen before renaming');
 const folders=[...new Set([...SYSTEM_FOLDERS,...storedFolders,...views.map(n=>n.path.split('/').slice(0,-1).join('/'))].flatMap(path=>path?path.split('/').map((_,i,a)=>a.slice(0,i+1).join('/')):[]))];
 if(!folders.includes(from))throw Error('Folder unavailable');
 const parent=from.split('/').slice(0,-1).join('/'),to=memoryFolderPath(parent,name,[...folders.filter(p=>p!==from),...records.map(n=>notePath(n))]);
 if(to===from)throw Error('No change');const moved=(path:string)=>inside(path)?to+path.slice(from.length):path;
 const nextFolders=folders.map(moved),nextViews=selected.map(n=>({...n,path:moved(n.path),version:n.version+1,history:[...n.history,n.body]}));
 if(nextFolders.some(p=>p.split('/').length>MAX_FOLDER_DEPTH))throw Error('Maximum 5 folder levels');
 const paths=[...views.map(n=>moved(n.path)),...nextFolders];if(new Set(paths.map(p=>p.toLowerCase())).size!==paths.length)throw Error('Name already exists');
 const updated=applyKnowledgeChanges(records,selected,nextViews);
 return {records:updated,folders:nextFolders.filter(p=>!isSystemFolder(p)).sort(),from,to};
}

export function planMemoryRecovery(records:Canonical[],storedFolders:string[],storedTrash:RecoveryBatch[],action:RecoveryAction){
 const views=records.filter(n=>n.state==='active').map(projectNote),folders=[...new Set([...SYSTEM_FOLDERS,...storedFolders,...views.map(n=>n.path.split('/').slice(0,-1).join('/'))].flatMap(path=>path?path.split('/').map((_,i,a)=>a.slice(0,i+1).join('/')):[]))];
 if(action.kind==='delete'){
  const actual=deletionContents(action.target,views,folders),prior=deletionContents(action.target,action.expectedNotes,folders),ordered=(notes:NoteView[])=>[...notes].sort((a,b)=>a.id.localeCompare(b.id));
  if(!equal(ordered(actual.notes),ordered(prior.notes)))throw Error('Item changed · reopen before deleting');
  if(!actual.notes.length&&!actual.folders.length)throw Error('Item unavailable');
  if(!action.id||storedTrash.some(b=>b.id===action.id))throw Error('Recovery identity conflict');
  const batch={id:action.id,label:action.label,...structuredClone(actual)},updated=applyKnowledgeChanges(records,actual.notes,[]);
  return {records:updated,folders:storedFolders.filter(path=>!actual.folders.includes(path)),trash:[...structuredClone(storedTrash),batch]};
 }
 if(action.kind!=='restore')throw Error('Invalid recovery action');
 const batch=action.batch,saved=storedTrash.find(b=>b.id===batch.id);
 if(saved?!equal(saved,batch):batch.notes.length!==1||batch.folders.length!==0||batch.id!=='recovered-'+batch.notes[0].id)throw Error('Recovery batch changed · reopen Trash');
 if(!canRestore(batch,views,folders))throw Error('Restore conflict · name already exists');
 for(const path of batch.folders)assertMutableFolder(path);
 for(const snapshot of batch.notes){
  const note=records.find(n=>n.id===snapshot.id),version=note?.revisions.length;
  if(!note||note.state!=='withdrawn'||!Number.isSafeInteger(snapshot.version)||snapshot.version<1||![snapshot.version,snapshot.version+1].includes(version))throw Error('Recovery snapshot changed · reopen Trash');
  const expected=projectNote({...note,revisions:note.revisions.slice(0,snapshot.version)}),last=projectNote(note);
  if(snapshot.body!==expected.body||snapshot.path!==expected.path||!equal(snapshot.history,expected.history)||snapshot.paths&&!equal(snapshot.paths,expected.paths)||last.body!==snapshot.body||last.path!==snapshot.path)throw Error('Recovery snapshot changed · reopen Trash');
 }
 const updated=applyKnowledgeChanges(records,[],batch.notes);
 return {records:updated,folders:[...new Set([...storedFolders,...batch.folders])],trash:structuredClone(storedTrash.filter(b=>b.id!==batch.id))};
}
