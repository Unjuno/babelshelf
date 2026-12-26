export type Entry={key:string;value:any};
export type StateSnapshot={notes:any[];settings:Entry[];runs:Entry[]};
export type StatePayload={schema:1|2;createdAt:string;notes:any[];settings?:Entry[];runs?:Entry[];excluded?:string[]};
export type RestoreConflict={store:'notes'|'settings'|'runs';key:string;label:string};
export type RestoreCounts={notes:number;settings:number;runs:number};
export type StateRestorePlan={conflicts:RestoreConflict[];added:RestoreCounts;writes:StateSnapshot|null};
// Schema 1 note conflicts retain the shape produced by mergeNotes.
export type BackupRestoreResult={conflicts:(RestoreConflict|{id:string;title:string;reason:string})[];added:RestoreCounts;restored:boolean};
export type BackupRestoreAction='review-note'|'review-settings'|'back'|'cancel'|'restore-note'|'restore-settings'|'restore'|'restore-new';
export type RestoreMode='strict'|'new-only';
export type BackupNoteRecovery={noteId:string;path:string;before:string;after:string;beforeVersion:number;sourceVersion:number};
export type BackupSettingsRecovery={group:string;noteId:string;before:string;after:string;beforeVersion:number;sourceVersion:number};
export type BackupRestoreReview={schema:StatePayload['schema'];expected:string;conflicts:RestoreConflict[];added:RestoreCounts;newOnly:boolean;newOnlyError:string;settingsRecovery:BackupSettingsRecovery[];noteRecovery:BackupNoteRecovery[];total:RestoreCounts&{originals:number}};
