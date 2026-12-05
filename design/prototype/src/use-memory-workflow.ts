import {useRef,useState} from 'react';
import type {Dialogue} from './dialogue-contract.ts';
import type {NoteView} from './knowledge-contract.ts';
import type {MetadataWriter} from './metadata-writer.ts';
import type {MemoryRecoveryResult,PurgeMemoryOptions,PurgeMemoryResult,RecoveryAction,RecoveryBatch,TrashPurgeSummary} from './memory-trash-contract.ts';

type MemoryWorkflowPorts={
 metadataReady:boolean;
 storagePending:boolean;
 notes:NoteView[];
 trash:RecoveryBatch[];
 settleWrites:()=>Promise<void>;
 folderWriter:Pick<MetadataWriter<string[]>,'committed'|'hydrate'>;
 trashWriter:Pick<MetadataWriter<RecoveryBatch[]>,'committed'|'hydrate'>;
 recover:(action:RecoveryAction,folders:string[]|undefined,trash:RecoveryBatch[]|undefined)=>Promise<MemoryRecoveryResult>;
 purge:(batches:RecoveryBatch[],trash:RecoveryBatch[]|undefined,options:PurgeMemoryOptions)=>Promise<PurgeMemoryResult>;
 rename:(from:string,name:string,notes:NoteView[],folders:string[]|undefined)=>Promise<{folders:string[];from:string;to:string}>;
 saveFolder:(commit:()=>Promise<{path:string;next:string[]}>)=>Promise<{note:{path:string;next:string[]}}|undefined>;
 createFolder:(path:string,folders:string[]|undefined)=>Promise<{path:string;folders:string[]}>;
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

/** Owns serialized Memory mutations and their committed metadata projections. */
export function useMemoryWorkflow(ports:MemoryWorkflowPorts){
 const lock=useRef(false),[busy,setBusy]=useState(false),[renaming,setRenaming]=useState(false);

 async function recover(action:RecoveryAction){
  if(lock.current)return false;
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

 async function renameFolder(from:string,name:string,notes:NoteView[]){
  if(lock.current)return false;
  lock.current=true;setBusy(true);setRenaming(true);ports.clearError();let committed=false;
  try{
   await ports.settleWrites();const expected=await ports.folderWriter.committed();
   const result=await ports.rename(from,name,notes,expected);committed=true;
   ports.folderWriter.hydrate(result.folders,result.folders);ports.setFolders(result.folders);await ports.refresh();return result;
  }catch(error){ports.showError(committed?'Renamed · reopen app to refresh':(error as Error).message);return false;}
  finally{lock.current=false;setBusy(false);setRenaming(false);}
 }

 async function createFolder(path:string){
  if(lock.current)return false;
  lock.current=true;setBusy(true);
  try{
   const saved=await ports.saveFolder(async()=>{
    await ports.settleWrites();const expected=await ports.folderWriter.committed();
    const result=await ports.createFolder(path,expected);
    ports.folderWriter.hydrate(result.folders,result.folders);return {path:result.path,next:result.folders};
   });
   if(!saved)return false;ports.setFolders(saved.note.next);return saved.note.path;
  }finally{lock.current=false;setBusy(false);}
 }

 return {busy,renaming,isBusy:()=>lock.current,recover,purge,renameFolder,createFolder};
}
