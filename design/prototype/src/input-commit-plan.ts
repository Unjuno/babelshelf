import {validateDialogue} from './conversation.ts';
import type {Dialogue} from './dialogue-contract.ts';
import {buildInputReadings,inputReadingKind,validateInputReadings,type ReviewedText} from './input-readings.ts';
import {originalNote,originalKey,validateOriginalLinks,checkAttachmentBatch,type OriginalAsset} from './original-assets.ts';
import {validateVoiceInputs} from './voice-input.ts';
import {assertFolderNamespace} from './storage-namespaces.ts';
import {stateHash} from './backup-hash.ts';
import type {StateSnapshot} from './backup-contract.ts';
// @ts-expect-error Shared baseline is JavaScript.
import {createNote,latest,checkNotes} from '../../../dist/core.js';

type Canonical=ReturnType<typeof createNote>;
export type ExpectedInputSettingsRevisions={models:number|null;harness:number|null};
export type InputSubmission={expected:Dialogue|undefined;next:Dialogue;originals:OriginalAsset[];readings:ReviewedText[];expectedSettingsRevisions?:ExpectedInputSettingsRevisions;created:Canonical[];turn:Dialogue['turns'][number]};
export type InputSubmissionPlan={next:Dialogue;created:Canonical[];derived:Canonical[];inputNotes:Canonical[]};

/** Freeze and validate the caller's send snapshot before an IndexedDB transaction opens. */
export function prepareInputSubmission(expected:Dialogue|undefined,next:Dialogue,originals:OriginalAsset[],readings:ReviewedText[]=[],expectedSettingsRevisions?:ExpectedInputSettingsRevisions):InputSubmission{
 ({expected,next,originals,readings,expectedSettingsRevisions}=structuredClone({expected,next,originals,readings,expectedSettingsRevisions}));
 if(expectedSettingsRevisions&&(['models','harness'] as const).some(group=>{const revision=expectedSettingsRevisions[group];return revision!==null&&(!Number.isSafeInteger(revision)||revision<1);}))throw Error('Invalid settings revision');
 validateDialogue(next);checkAttachmentBatch(originals.map(asset=>({size:asset.bytes})));const created=originals.map(originalNote);
 if(next.revision!==(expected?.revision??0)+1||next.turns.length!==(expected?.turns.length??0)+1||stateHash(next.turns.slice(0,-1))!==stateHash(expected?.turns??[]))throw Error('Invalid submitted input');
 const turn=next.turns.at(-1)!,ids=new Set(originals.map(asset=>asset.id));
 if(ids.size!==originals.length||!Array.isArray(turn.attachments)||new Set(turn.attachments.map(attachment=>attachment.id)).size!==turn.attachments.length||[...ids].some(id=>!turn.attachments!.some(attachment=>attachment.id===id))||turn.attachments.some(attachment=>!attachment.asset||attachment.asset.id!==attachment.id))throw Error('Attachment input mismatch');
 return {expected,next,originals,readings,expectedSettingsRevisions,created,turn};
}

/** Validate the frozen send against one persisted snapshot and return its complete write plan. */
export function planInputSubmission(current:StateSnapshot,submission:InputSubmission):InputSubmissionPlan{
 const {expected,next,originals,readings,expectedSettingsRevisions,created,turn}=submission;
 if(stateHash(current.settings.find(setting=>setting.key==='ui-v1-dialogue')?.value)!==stateHash(expected))throw Error('Conversation changed in another tab · reopen to continue');
 if(expectedSettingsRevisions)for(const group of ['models','harness'] as const){const id=group==='models'?'settings-models':'settings-harness',record=current.notes.find(note=>note.id===id&&note.state==='active'),revision=record?latest(record).version:null;if(revision!==expectedSettingsRevisions[group])throw Error('Settings changed in another tab · send again');}
 if(created.some(note=>current.notes.some(old=>old.id===note.id))||originals.some(asset=>current.runs.some(run=>run.key===originalKey(asset.id))))throw Error('Original already saved');
 const runs=[...current.runs,...originals.map(asset=>({key:originalKey(asset.id),value:asset}))],derived=buildInputReadings(readings,runs),notes=[...current.notes,...created,...derived];
 if(derived.some(note=>!turn.attachments!.some(attachment=>attachment.reading?.noteId===note.id&&attachment.reading?.kind===inputReadingKind(note))))throw Error('Input reading mismatch');
 checkNotes(notes);assertFolderNamespace(notes,current.settings.find(setting=>setting.key==='ui-v1-folders')?.value??[]);
 const links=validateOriginalLinks(notes,[{key:'ui-v1-dialogue',value:next}],runs);
 validateVoiceInputs(next,links);
 validateInputReadings(next,links);
 for(const attachment of turn.attachments!)if(attachment.reading&&!notes.some(note=>note.id===attachment.reading?.noteId&&note.state==='active'&&latest(note).version===attachment.reading?.revision))throw Error('Input source changed');
 for(const attachment of turn.attachments!)if(!notes.some(note=>note.id===attachment.id&&note.originalAsset&&note.state==='active'))throw Error('Original withdrawn or unavailable');
 checkAttachmentBatch(turn.attachments!.map(attachment=>({size:runs.find(run=>run.key===originalKey(attachment.id))!.value.bytes})));
 return {next,created,derived,inputNotes:[...created,...derived]};
}
