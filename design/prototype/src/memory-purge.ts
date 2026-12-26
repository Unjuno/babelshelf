import {validateState} from './backup-state.ts';
import {assertMutableFolder} from './memory-paths.ts';
import {isSynthesizedRecoveryBatch} from './memory-trash.ts';
import {conversationDialogueEntries,isConversationDialogueKey} from './conversation-sessions.ts';
import {validateTurnActivityBackup} from './turn-activity-pages.ts';
import {withoutWorkingFile} from './working-file.ts';
import {noticeView,taskRunView} from './task-records.ts';
import {collectMemoryReferences,removeConversationMemoryReferences,removeLinkedActivityEntries} from './memory-reference-cleanup.ts';
import {originalKey} from './original-assets.ts';
import type {StateSnapshot} from './backup-contract.ts';
import type {Dialogue} from './dialogue-contract.ts';
import type {NoteView} from './knowledge-contract.ts';
import type {PurgeMemoryOptions,PurgeMemoryResult,RecoveryBatch} from './memory-trash-contract.ts';
// @ts-expect-error Shared paths are JavaScript.
import {notePath} from '../../../dist/files.js';

export class TrashPurgeError extends Error {
 readonly code:'changed'|'protected'|'referenced';
 constructor(code:'changed'|'protected'|'referenced',message:string){super(message);this.name='TrashPurgeError';this.code=code;}
}

export type MemoryPurgeProjection={projectNote:(note:any)=>NoteView;equal:(left:unknown,right:unknown)=>boolean};
export type MemoryPurgePlan={result:PurgeMemoryResult;deletedIds:Set<string>;originalKeys:Set<string>;activityRunPlan:ReturnType<typeof removeLinkedActivityEntries>|undefined;dialogueUpdates:Map<string,Dialogue>};

/** Validate reviewed Trash batches and calculate every local write before the store mutates IndexedDB. */
export function planMemoryPurge(current:StateSnapshot,batches:RecoveryBatch[],expectedTrash:RecoveryBatch[]|undefined,options:PurgeMemoryOptions,projection:MemoryPurgeProjection):MemoryPurgePlan{
 const {projectNote,equal}=projection,actualTrash=current.settings.find(setting=>setting.key==='ui-v1-trash')?.value;
 if(!equal(actualTrash,expectedTrash))throw new TrashPurgeError('changed','Recovery data changed · reopen Trash');
 if(!Array.isArray(batches)||!batches.length||new Set(batches.map(batch=>batch.id)).size!==batches.length)throw Error('Invalid Trash selection');
 const trash:RecoveryBatch[]=actualTrash??[],noteBatch=new Map<string,string>();
 for(const batch of batches){
  const saved=trash.find(item=>item.id===batch.id);
  if(saved?!equal(saved,batch):!isSynthesizedRecoveryBatch(batch))throw new TrashPurgeError('changed','Recovery batch changed · reopen Trash');
  for(const path of batch.folders)try{assertMutableFolder(path);}catch{throw new TrashPurgeError('protected','Built-in folder is protected');}
  for(const snapshot of batch.notes){
   if(noteBatch.has(snapshot.id))throw Error('Recovery batch overlap');noteBatch.set(snapshot.id,batch.id);
   const note=current.notes.find(item=>item.id===snapshot.id),version=note?.revisions.length;
   if(note?.ui?.protected||note?.ui?.managed)throw new TrashPurgeError('protected','Built-in record is protected');
   if(!note||note.state!=='withdrawn'||!Number.isSafeInteger(snapshot.version)||snapshot.version<1||![snapshot.version,snapshot.version+1].includes(version))throw new TrashPurgeError('changed','Recovery snapshot changed · reopen Trash');
   const expected=projectNote({...note,revisions:note.revisions.slice(0,snapshot.version)}),last=projectNote(note);
   if(saved&&!equal(snapshot,expected)||snapshot.body!==expected.body||snapshot.path!==expected.path||!equal(snapshot.history,expected.history)||snapshot.paths&&!equal(snapshot.paths,expected.paths)||last.body!==snapshot.body||last.path!==snapshot.path)throw new TrashPurgeError('changed','Recovery snapshot changed · reopen Trash');
  }
 }
 const dialogues=conversationDialogueEntries(current.settings);
 const activityPages=options.removeActivityLinks?validateTurnActivityBackup(dialogues,current.runs):undefined;
 const selectedBatchIds=new Set(batches.map(batch=>batch.id)),allIds=new Set(noteBatch.keys()),retainedBatchIds=new Set<string>();
 const retainedRecovered=()=>batches.filter(batch=>retainedBatchIds.has(batch.id)&&!trash.some(saved=>saved.id===batch.id));
 let deletedIds=new Set<string>(),deletedBatchIds=new Set<string>(),nextTrash:RecoveryBatch[]=[],originalKeys=new Set<string>(),dialogue:Dialogue|undefined,dialogueUpdates=new Map<string,Dialogue>(),dialogueLinksRemoved=0,activityEntriesRemoved=0,activityRunPlan:ReturnType<typeof removeLinkedActivityEntries>|undefined,candidate:StateSnapshot;
 const retentionOwners=new Map<string,Set<string>>(),recordRetentionOwners=(value:unknown,label:string,ownerId?:string)=>{for(const noteId of collectMemoryReferences(value,allIds)){if(noteId===ownerId)continue;const batchId=noteBatch.get(noteId);if(!batchId)continue;const owners=retentionOwners.get(batchId)??new Set<string>();owners.add(label);retentionOwners.set(batchId,owners);}};
 for(;;){
  deletedIds=new Set([...allIds].filter(id=>!retainedBatchIds.has(noteBatch.get(id)!)));
  deletedBatchIds=new Set([...selectedBatchIds].filter(id=>!retainedBatchIds.has(id)));
  const linkedActivityNoteIds=new Set<string>();
  if(options.removeActivityLinks){
   for(const note of current.notes)if(deletedIds.has(note.id)&&note.ui?.recordType==='execution'&&taskRunView(note).status==='running')throw new TrashPurgeError('referenced','Stop scheduled work before deleting its linked records');
   let changed=true;while(changed){changed=false;for(const note of current.notes){const recordType=note.ui?.recordType;if(deletedIds.has(note.id)||linkedActivityNoteIds.has(note.id)||(recordType!=='execution'&&recordType!=='notification'))continue;
    const read=recordType==='execution'?taskRunView:noticeView;let linked=false;
    for(const revision of note.revisions){const view=read({...note,revisions:[revision]});if(collectMemoryReferences(view,deletedIds).size){linked=true;break;}}
    if(linked){if(recordType==='execution'&&taskRunView(note).status==='running')throw new TrashPurgeError('referenced','Stop scheduled work before deleting its linked records');linkedActivityNoteIds.add(note.id);deletedIds.add(note.id);changed=true;}
   }}
  }
  for(const batch of trash)if(batch.notes.every(note=>deletedIds.has(note.id))&&!batch.folders.length)deletedBatchIds.add(batch.id);
  const recovered=retainedRecovered();
  nextTrash=[...trash.filter(batch=>!deletedBatchIds.has(batch.id)).map(batch=>({...batch,notes:batch.notes.filter(note=>!deletedIds.has(note.id))})).filter(batch=>batch.notes.length||batch.folders.length),...recovered];
  originalKeys=new Set(current.notes.filter(note=>deletedIds.has(note.id)&&note.originalAsset).map(note=>originalKey(note.id)));
  dialogue=undefined;dialogueUpdates=new Map();dialogueLinksRemoved=0;
  for(const {key,dialogue:before} of dialogues){
   let next=before;
   if(options.removeConversationLinks){const clean=removeConversationMemoryReferences(next,deletedIds);next=clean.dialogue;dialogueLinksRemoved+=clean.removed;}
   if(before.currentFile&&deletedIds.has(before.currentFile.noteId))next=withoutWorkingFile(next,before.currentFile);
   if(next.revision!==before.revision){dialogueUpdates.set(key,next);if(key==='ui-v1-dialogue')dialogue=next;}
  }
  const remainingRuns=current.runs.filter(run=>!originalKeys.has(run.key));activityRunPlan=activityPages?removeLinkedActivityEntries(remainingRuns,deletedIds,activityPages):undefined;activityEntriesRemoved=(activityRunPlan?.removed??0)+[...linkedActivityNoteIds].filter(id=>!selectedBatchIds.has(noteBatch.get(id)??'')).length;
  candidate={notes:current.notes.filter(note=>!deletedIds.has(note.id)),settings:current.settings.filter(setting=>setting.key!=='ui-v1-trash').map(setting=>dialogueUpdates.has(setting.key)?{...setting,value:dialogueUpdates.get(setting.key)}:setting).concat([{key:'ui-v1-trash',value:nextTrash}]),runs:activityRunPlan?.rows??remainingRuns};
  const referencedIds=collectMemoryReferences(candidate,deletedIds);
  for(const note of candidate.notes)recordRetentionOwners(note,notePath(note),note.id);
  for(const entry of candidate.settings){if(entry.key==='ui-v1-trash'){if(Array.isArray(entry.value))for(const batch of entry.value)if(!selectedBatchIds.has(batch.id))recordRetentionOwners(batch,'Another Trash entry');continue;}recordRetentionOwners(entry.value,entry.key==='ui-v1-dialogue'?'Current conversation':isConversationDialogueKey(entry.key)?'Conversation history':'Saved local settings');}
  for(const entry of candidate.runs)recordRetentionOwners(entry.value,'Local activity data');
  // Execution and notification links live inside versioned JSON bodies. Decode only those canonical records.
  for(const note of candidate.notes){
   const read=note.ui?.recordType==='execution'?taskRunView:note.ui?.recordType==='notification'?noticeView:null;
   if(read)for(const revision of note.revisions){const view=read({...note,revisions:[revision]});for(const id of collectMemoryReferences(view,deletedIds))referencedIds.add(id);recordRetentionOwners(view,notePath(note),note.id);}
  }
  const blockedBatches=new Set([...referencedIds].map(id=>noteBatch.get(id)).filter((id):id is string=>!!id)),newlyRetained=[...blockedBatches].filter(id=>!retainedBatchIds.has(id));
  if(!newlyRetained.length)break;newlyRetained.forEach(id=>retainedBatchIds.add(id));
 }
 try{validateState(candidate);}catch{throw new TrashPurgeError('referenced','Stored data has retained dependencies or cannot be validated');}
 const result:PurgeMemoryResult={trash:nextTrash,purgedBatchIds:[...deletedBatchIds],retainedBatchIds:[...retainedBatchIds],retainedReferences:[...retainedBatchIds].map(batchId=>({batchId,referencedBy:[...(retentionOwners.get(batchId)??[])].sort()})),...(dialogue?{dialogue}:{}),...(dialogueLinksRemoved?{dialogueLinksRemoved}:{}),...(activityEntriesRemoved?{activityEntriesRemoved}:{})};
 return {result,deletedIds,originalKeys,activityRunPlan,dialogueUpdates};
}
