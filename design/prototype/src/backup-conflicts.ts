import type {RestoreConflict,RestoreCounts} from './backup-contract.ts';
import {PENDING_CORRECTION_KEY} from './pending-correction.ts';
import {PENDING_NOTE_REVIEW_KEY} from './pending-note-review.ts';

export function restoreCount(count:number,unit:'record'|'original'|'conflict'|'linked entry'){
 const label=count===1?unit:unit==='linked entry'?'linked entries':unit+'s';
 return count+' '+label;
}

// Original bytes, settings and receipts are linked rows, not extra notes.
export function restoreAdditions({notes,settings,runs}:RestoreCounts){
 const parts=[];
 if(notes)parts.push(restoreCount(notes,'record'));
 if(settings+runs)parts.push(restoreCount(settings+runs,'linked entry'));
 return parts.join(' · ');
}

export function restoreConflictLabel(conflict:RestoreConflict){
 if(conflict.store==='notes')return conflict.label;
 if(conflict.store==='runs')return 'History';
 return ({'ui-v1-dialogue':'Messages','ui-v1-folders':'Folders','ui-v1-trash':'Trash',[PENDING_CORRECTION_KEY]:'Pending changes',[PENDING_NOTE_REVIEW_KEY]:'Pending note'} as Record<string,string>)[conflict.key]??'Settings';
}
