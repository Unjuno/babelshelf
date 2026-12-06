import {useEffect} from 'react';
import {CaretRight} from '@phosphor-icons/react';

function backupPickerStatusRole(message:string):'status'|'alert'{
 return message.startsWith('Choose a backup file')||message.startsWith('Checking backup')||message.startsWith('No backup selected')||message.startsWith('Stop generation first')?'status':'alert';
}

export function LocalFileActions({trashCount,backupBusy,backupPickerStatus,backupInputRef,onTrash,onProcessingHistory,onExportBackup,onRestoreBackup,onBackupFile,onBackupCancel}:{trashCount:number;backupBusy:boolean;backupPickerStatus:string;backupInputRef:{current:HTMLInputElement|null};onTrash:()=>void;onProcessingHistory:()=>void;onExportBackup:()=>void;onRestoreBackup:()=>void;onBackupFile:(file:File)=>void;onBackupCancel:()=>void}){
 useEffect(()=>{
  const input=backupInputRef.current;
  if(!input)return;
  input.addEventListener('cancel',onBackupCancel);
  return()=>input.removeEventListener('cancel',onBackupCancel);
 },[backupInputRef,onBackupCancel]);
 return <section aria-label="Local file actions">
  {backupPickerStatus&&<div className="sheet-operation-error" role={backupPickerStatusRole(backupPickerStatus)}>{backupPickerStatus}</div>}
  <label className="backup-file-selection">Choose backup file
   <input ref={backupInputRef} type="file" accept=".brainpack,application/json" disabled={backupBusy} onChange={event=>{
    const file=event.currentTarget.files?.[0];
    event.currentTarget.value='';
    if(file)onBackupFile(file);
   }}/>
  </label>
  <button className="settings-action" aria-label="Trash" disabled={backupBusy} onClick={onTrash}><span>Trash{trashCount>0?' · '+trashCount:''}</span><CaretRight size={18}/></button>
  <button className="settings-action" disabled={backupBusy} onClick={onProcessingHistory}>Processing history<CaretRight size={18}/></button>
  <button className="settings-action" disabled={backupBusy} onClick={onExportBackup}>{backupBusy?'Preparing backup…':'Export backup'}<CaretRight size={18}/></button>
  <button className="settings-action" disabled={backupBusy} onClick={onRestoreBackup}>{backupBusy?'Checking backup…':'Restore backup'}<CaretRight size={18}/></button>
 </section>;
}
