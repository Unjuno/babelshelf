import {useState} from 'react';
import {canRestore,trashLocation} from './memory-trash';
import type {RecoveryBatch,PurgeMemoryOptions,TrashPurgeSummary} from './memory-trash-contract.ts';
import type {NoteView} from './knowledge-contract';

export function TrashSheet({trash,notes,folders,busy,onRestore,onPurge,onClose}:{trash:RecoveryBatch[];notes:NoteView[];folders:string[];busy:boolean;onRestore:(batch:RecoveryBatch)=>void;onPurge:(batches:RecoveryBatch[],options:PurgeMemoryOptions)=>Promise<false|TrashPurgeSummary>;onClose:()=>void}){
 const [review,setReview]=useState<RecoveryBatch[]|null>(null);
 const [removeConversationLinks,setRemoveConversationLinks]=useState(false);
 const [purgeResult,setPurgeResult]=useState<TrashPurgeSummary|null>(null);
 const [purgeError,setPurgeError]=useState('');
 const retainedByTrash=purgeResult?.retainedReferences.some(reference=>reference.referencedBy.includes('Another Trash entry'))??false;
 const retainedByConversation=purgeResult?.retainedReferences.some(reference=>reference.referencedBy.includes('Current conversation'))??false;
 async function confirmPurge(){if(!review)return;setPurgeError('');try{const result=await onPurge(review,{removeConversationLinks,removeActivityLinks:removeConversationLinks});if(result){setReview(null);setPurgeResult(result.retained||result.dialogueLinksRemoved||result.activityEntriesRemoved?result:null);setRemoveConversationLinks(false);}else setPurgeError('Items could not be deleted. Review the error, or close Trash and try again.');}catch(error){setPurgeError(error instanceof Error?error.message:'Items could not be deleted. Close Trash and try again.');}}
 if(review)return <div className="trash-purge-review">
  <h3>Delete permanently?</h3>
  <p>{review.length===1?review[0].label:`${review.length} entries in Trash`}</p>
  <p>This cannot be undone. Referenced entries stay in Trash; other selected entries can still be deleted.</p>
  <label className="setting-row"><input type="checkbox" checked={removeConversationLinks} disabled={busy} onChange={event=>setRemoveConversationLinks(event.target.checked)}/><span>Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.</span></label>
  {purgeError&&<p role="alert">{purgeError}</p>}
  <div className="action-row"><button className="quiet-button" disabled={busy} onClick={()=>{setPurgeError('');setReview(null);}}>Cancel</button><button className="solid-button danger-button" disabled={busy} onClick={()=>void confirmPurge()}>{busy?'Deleting…':'Delete permanently'}</button></div>
 </div>;
 return <div className="trash-list">{purgeResult&&<><p role="status">{purgeResult.purged?`${purgeResult.purged} ${purgeResult.purged===1?'entry':'entries'} deleted. `:'No entries deleted. '}{purgeResult.dialogueLinksRemoved?`${purgeResult.dialogueLinksRemoved} conversation link${purgeResult.dialogueLinksRemoved===1?'':'s'} removed. `:''}{purgeResult.activityEntriesRemoved?`${purgeResult.activityEntriesRemoved} linked activity entr${purgeResult.activityEntriesRemoved===1?'y':'ies'} removed. `:''}{purgeResult.retained?`${purgeResult.retained} referenced ${purgeResult.retained===1?'entry was':'entries were'} kept in Trash to preserve linked data.`:'No referenced entries remain.'}</p>{purgeResult.retained>0&&<><p>These saved items still point to the retained files.</p>{retainedByTrash&&<p>Select all linked items together with Empty Trash to remove a linked group.</p>}{retainedByConversation&&<p>To remove conversation links, select the items again and check “Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.”</p>}<ul aria-label="Trash retention references">{purgeResult.retainedReferences.map(reference=>{const batch=trash.find(item=>item.id===reference.batchId);return <li key={reference.batchId}>{batch?.label??'A retained Trash entry'} · Referenced by: {reference.referencedBy.length?reference.referencedBy.join(', '):'A saved dependency whose location could not be identified'}.</li>;})}</ul></>}</>}{trash.length?trash.map(batch=><div className="notification-row" key={batch.id}>
  <div className="trash-item"><span>{batch.label}</span>{trashLocation(batch)&&<small>{trashLocation(batch)}</small>}<small>{batch.notes.length} {batch.notes.length===1?'file':'files'} · {batch.folders.length} {batch.folders.length===1?'folder':'folders'}</small>{!canRestore(batch,notes,folders)&&<small>Path conflict</small>}</div>
  <div className="trash-actions"><button className="quiet-button" aria-label={'Restore '+(trashLocation(batch)??batch.label)} disabled={busy||!canRestore(batch,notes,folders)} onClick={()=>onRestore(batch)}>Restore</button><button className="quiet-button danger-button" aria-label={'Delete permanently '+(trashLocation(batch)??batch.label)} disabled={busy} onClick={()=>setReview(structuredClone([batch]))}>Delete permanently</button></div>
 </div>):<div className="empty-state">Trash is empty</div>}
 <div className="action-row">{trash.length>0&&<button className="quiet-button danger-button" disabled={busy} onClick={()=>setReview(structuredClone(trash))}>Empty Trash</button>}<button className="quiet-button" disabled={busy} onClick={onClose}>Close</button></div></div>;
}
