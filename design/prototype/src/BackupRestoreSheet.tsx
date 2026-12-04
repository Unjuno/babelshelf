import type {BackupRestoreReview} from './backup-contract.ts';
import {restoreConflictLabel} from './backup-conflicts.ts';
import {CaretRight} from '@phosphor-icons/react';

export type BackupRestoreAction='review-note'|'review-settings'|'back'|'cancel'|'restore-note'|'restore-settings'|'restore'|'restore-new';

type BackupRestoreSheetProps={
 review:BackupRestoreReview|null;
 reviewingNote:string|null;
 reviewingSettings:boolean;
 busy:boolean;
 onAction:(action:BackupRestoreAction,noteId?:string)=>void;
};

export function BackupRestoreSheet({review,reviewingNote,reviewingSettings,busy,onAction}:BackupRestoreSheetProps){
 return <div className="schedule-form creation-form schedule-form--task">
  <div className="task-fields">
   {reviewingNote?review?.noteRecovery.filter(change=>change.noteId===reviewingNote).map(change=><section key={change.noteId} className="model-settings">
    <h2>{change.path}</h2>
    <div className="source-revision">Current · v{change.beforeVersion}</div>
    <pre className="file-body">{change.before}</pre>
    <div className="source-revision">After · backup v{change.sourceVersion} · New revision</div>
    <pre className="file-body">{change.after}</pre>
   </section>):reviewingSettings?review?.settingsRecovery.map(change=><section key={change.noteId} className="model-settings">
    <h2>{change.group[0].toUpperCase()+change.group.slice(1)}</h2>
    <div className="source-revision">Current · v{change.beforeVersion}</div>
    <pre className="file-body">{change.before}</pre>
    <div className="source-revision">After · backup v{change.sourceVersion}</div>
    <pre className="file-body">{change.after}</pre>
   </section>):review&&<>
    <p>{review.total.notes} records · {review.total.originals} originals</p>
    <div className="turn-status">{review.schema===1?'Notes only':'Model assets and unsaved input excluded'}</div>
    {review.conflicts.length>0&&<>
     <p role="alert">{review.conflicts.length} conflicts · Existing kept</p>
     <div className="version-list">{review.conflicts.map(conflict=><div className="file-heading" key={conflict.store+conflict.key}>{restoreConflictLabel(conflict)}</div>)}</div>
     {review.newOnly&&<div className="turn-status">New · {review.added.notes} records · {review.added.settings+review.added.runs} linked entries</div>}
     {review.newOnlyError&&<div role="alert">{review.newOnlyError}</div>}
    </>}
   </>}
   {!reviewingNote&&!reviewingSettings&&review?.noteRecovery.map(change=><button className="settings-action" key={change.noteId} disabled={busy} onClick={()=>onAction('review-note',change.noteId)}>Review {change.path}<CaretRight size={18}/></button>)}
   {!reviewingNote&&!reviewingSettings&&!!review?.settingsRecovery.length&&<button className="settings-action" disabled={busy} onClick={()=>onAction('review-settings')}>Review settings<CaretRight size={18}/></button>}
   {reviewingSettings&&<div className="turn-status">History retained · Downloads off · No model preparation</div>}
  </div>
  <div className="action-row">
   <button className="quiet-button" disabled={busy} onClick={()=>onAction(reviewingSettings||reviewingNote?'back':'cancel')}>{reviewingSettings||reviewingNote?'Back':'Cancel'}</button>
   {reviewingNote?<button className="solid-button" disabled={busy} onClick={()=>onAction('restore-note')}>Restore as revision</button>:reviewingSettings?<button className="solid-button" disabled={busy||!review?.settingsRecovery.length} onClick={()=>onAction('restore-settings')}>Apply settings</button>:<button className="solid-button" disabled={busy||!review||(review.conflicts.length>0&&!review.newOnly)} onClick={()=>onAction(review?.conflicts.length?'restore-new':'restore')}>{review?.conflicts.length&&review.newOnly?'Restore new':'Restore'}</button>}
  </div>
 </div>;
}
