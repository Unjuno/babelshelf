import {useRef,useState} from 'react';
import type {Dialogue} from './dialogue-contract.ts';
import type {NoteView} from './knowledge-contract.ts';
import type {MetadataWriter} from './metadata-writer.ts';
import type {MemoryRecoveryResult,PurgeMemoryOptions,PurgeMemoryResult,RecoveryAction,RecoveryBatch,TrashPurgeSummary} from './memory-trash-contract.ts';

type MemoryRecoveryPorts={
 metadataReady:boolean;
 storagePending:boolean;
 notes:NoteView[];
 trash:RecoveryBatch[];
 folderRenameBusy:()=>boolean;
 settleWrites:()=>Promise<void>;
 folderWriter:Pick<MetadataWriter<string[]>,'committed'|'hydrate'>;
 trashWriter:Pick<MetadataWriter<RecoveryBatch[]>,'committed'|'hydrate'>;
 recover:(action:RecoveryAction,folders:string[]|undefined,trash:RecoveryBatch[]|undefined)=>Promise<MemoryRecoveryResult>;
 purge:(batches:RecoveryBatch[],trash:RecoveryBatch[]|undefined,options:PurgeMemoryOptions)=>Promise<PurgeMemoryResult>;
 setFolders:(folders:string[])=>void;
 setTrash:(trash:RecoveryBatch[])=>void;
 applyDialogue:(dialogue:Dialogue)=>void;
 refresh:()=>Promise<void>;
 showError:(message:string)=>void;
 clearError:()=>void;
};

function visibleRecoveryBatches(saved:RecoveryBatch[],current:RecoveryBatch[],preserve:(batch:RecoveryBatch)=>boolean){
 return [...saved,...current.filter(batch=>batch.id.startsWith('recovered-')&&preserve(batch)&&!saved.some(real=>real.notes.some(note=>batch.notes.some(old=>old.id===note.id))))];
}

/** Owns Memory recovery/purge exclusion, write ordering, committed-state projection and refresh errors. */
export function useMemoryRecoveryWorkflow(ports:MemoryRecoveryPorts){
 const lock=useRef(false),[busy,setBusy]=useState(false);

 async function recover(action:RecoveryAction){
  if(lock.current||ports.folderRenameBusy())return false;
  lock.current=true;setBusy(true);ports.clearError();let committed=false;
  try{
   await ports.settleWrites();
   const [folders,trash]=await Promise.all([ports.folderWriter.committed(),ports.trashWriter.committed()]);
   const result=await ports.recover(action,folders,trash);committed=true;
   const displayed=visibleRecoveryBatches(result.trash,ports.trash,batch=>!(action.kind==='restore'&&batch.id===action.batch.id));
   ports.folderWriter.hydrate(result.folders,result.folders);ports.trashWriter.hydrate(result.trash,displayed);
   ports.setFolders(result.folders);ports.setTrash(displayed);await ports.refresh();return true;
  }catch(error){ports.showError(committed?'Saved · reopen app to refresh':(error as Error).message);return false;}
  finally{lock.current=false;setBusy(false);}
 }

 async function purge(batches:RecoveryBatch[],options:PurgeMemoryOptions={}):Promise<false|TrashPurgeSummary>{
  if(lock.current||ports.storagePending||!ports.metadataReady){ports.showError(!ports.metadataReady?'Trash is still loading · try again shortly':'Storage is busy · wait for the current save, then try again');return false;}
  lock.current=true;setBusy(true);ports.clearError();let committed=false;
  try{
   await ports.settleWrites();const expected=await ports.trashWriter.committed();
   const result=await ports.purge(batches,expected,options);committed=true;
   if(result.dialogue)ports.applyDialogue(result.dialogue);
   const selected=new Set(batches.map(batch=>batch.id)),retained=new Set(result.retainedBatchIds);
   const displayed=visibleRecoveryBatches(result.trash,ports.trash,batch=>!selected.has(batch.id)||retained.has(batch.id));
   ports.trashWriter.hydrate(result.trash,displayed);ports.setTrash(displayed);await ports.refresh();
   return {purged:result.purgedBatchIds.length,retained:result.retainedBatchIds.length,retainedReferences:result.retainedReferences,...(result.dialogueLinksRemoved?{dialogueLinksRemoved:result.dialogueLinksRemoved}:{}),...(result.activityEntriesRemoved?{activityEntriesRemoved:result.activityEntriesRemoved}:{})};
  }catch(error){ports.showError(committed?'Deleted permanently · reopen the app to view':(error as Error).message||'Could not delete items');return false;}
  finally{lock.current=false;setBusy(false);}
 }

 return {busy,isBusy:()=>lock.current,recover,purge};
}
