import {sourceReferenceForView} from './note-provenance.ts';
import {validateDialogueCopyRecord} from './dialogue-copy.ts';
import type {NoteView} from './knowledge-contract.ts';
// @ts-expect-error Shared baseline is plain JavaScript.
import {createNote,latest} from '../../../dist/core.js';
// @ts-expect-error Shared baseline is plain JavaScript.
import {defaultPath,notePath} from '../../../dist/files.js';

type Canonical=ReturnType<typeof createNote>;

/** Project a canonical persisted note into its stable application view. */
export function projectNote(n:Canonical):NoteView {
 validateDialogueCopyRecord(n);const v=latest(n);return {id:n.id,path:notePath(n),body:v.body,version:v.version,history:n.revisions.slice(0,-1).map((r:any)=>r.body),...(n.kind?{kind:n.kind}:{}),...(Array.isArray(n.sources)?{sources:n.sources.map(sourceReferenceForView)}:{}),paths:(()=>{const fallback=defaultPath(n.revisions[0].title,n.id);return n.revisions.map((r:any)=>r.path??fallback);})(),protected:!!n.ui?.protected,managed:!!n.ui?.managed,...(n.ui?.recordType?{recordType:n.ui.recordType,nextAt:n.taskCursor?.nextAt,requiresReview:!!n.ui.requiresReview,readOnly:n.ui.recordType!=='schedule'}:{}),...(n.dialogueCopy?{dialogueCopy:structuredClone(n.dialogueCopy)}:{}),...(n.dialogueCopyCoverage?{dialogueCopyCoverage:n.dialogueCopyCoverage}:{}),...(n.importedFrom?{importedFrom:n.importedFrom}:{}),...(n.originalAsset?{originalAsset:structuredClone(n.originalAsset)}:{}),...(n.mediaSource?{mediaSource:structuredClone(n.mediaSource)}:{}),...(n.visionText?{vision:{model:n.visionText.model,revision:n.visionText.revision,prompt:n.visionText.prompt}}:{})};
}
