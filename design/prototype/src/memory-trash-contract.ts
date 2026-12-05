import type {Dialogue} from './dialogue-contract.ts';
import type {NoteView} from './knowledge-contract.ts';

/** Canonical view of one recoverable deletion batch. */
export type RecoveryBatch={id:string;label:string;notes:NoteView[];folders:string[]};

/** Revision-bound commands accepted by the Memory recovery transaction. */
export type RecoveryAction=
 |{kind:'delete';target:{kind:'file'|'folder';value:string};expectedNotes:NoteView[];id:string;label:string}
 |{kind:'restore';batch:RecoveryBatch};

/** Result committed by the canonical store after restoring or withdrawing a Memory target. */
export type MemoryRecoveryResult={folders:string[];trash:RecoveryBatch[]};

/** User choices that may remove links while permanently deleting reviewed files. */
export type PurgeMemoryOptions={removeConversationLinks?:boolean;removeActivityLinks?:boolean};

/** References that prevented one or more selected batches from being purged. */
export type PurgeRetentionReference={batchId:string;referencedBy:string[]};

/** Result committed atomically by the canonical Memory store. */
export type PurgeMemoryResult={trash:RecoveryBatch[];purgedBatchIds:string[];retainedBatchIds:string[];retainedReferences:PurgeRetentionReference[];dialogue?:Dialogue;dialogueLinksRemoved?:number;activityEntriesRemoved?:number};

/** Small result presented by the Trash UI after the store transaction completes. */
export type TrashPurgeSummary=Pick<PurgeMemoryResult,'retainedReferences'|'dialogueLinksRemoved'|'activityEntriesRemoved'>&{purged:number;retained:number};
