import {makeAnswerCopyReview,reviewedDialogueCopy,type DialogueCopyReview} from './dialogue-copy.ts';
import {createNewNoteView,newNoteSourceRef} from './note-creation.ts';
import {makePendingNoteReview,type PendingNoteReview} from './pending-note-review.ts';
import {uniqueMemoryFilePath,suggestedNoteName} from './memory-paths.ts';
import type {Dialogue,DialogueTurn} from './dialogue-contract.ts';
import type {NoteView} from './knowledge-contract.ts';

export type CapturedNoteRequest={turnId:string;source:DialogueCopyReview|null;body:string;sources:NonNullable<DialogueTurn['refs']>;kind:'original'|'generated'};
export type CapturedNoteResult={kind:'saved';note:NoteView;acknowledgementError?:string}|{kind:'review';review:PendingNoteReview;source:DialogueCopyReview|null};
export type CapturedNoteWorkflowDependencies={
 dialogue:Dialogue;
 availablePaths:()=>Promise<{occupied:string[];withdrawn:string[]}>;
 commitOriginal:(create:()=>Promise<NoteView>,acknowledge:(note:NoteView)=>Promise<void>)=>Promise<{note:NoteView;acknowledgementError?:string}|undefined>;
 stageReview:(review:PendingNoteReview)=>Promise<PendingNoteReview>;
 finishTurn:(turnId:string,value:{status:string;refs?:NonNullable<DialogueTurn['refs']>})=>Promise<void>;
};

async function directSaveFailure(error:unknown,path:string,availablePaths:CapturedNoteWorkflowDependencies['availablePaths']):Promise<Error>{
 const message=(error as Error).message;
 if(message==='Markdown path conflict'&&path){
  try{const available=await availablePaths();if(available.withdrawn.some(value=>value.toLowerCase()===path.toLowerCase()))return Error('Name used by a deleted file · restore it from Trash before reusing this path');}catch{/* Keep the original save failure if the recovery lookup is unavailable. */}
 }
 return Error(message);
}

/**
 * Owns the save policy for captured dialogue: unreviewed original text can be
 * saved directly, while generated or source-selected copies remain inert until
 * the user reviews them. UI state and the underlying persistence ports stay at
 * the application boundary.
 */
export async function saveCapturedNote(capture:CapturedNoteRequest,dependencies:CapturedNoteWorkflowDependencies):Promise<CapturedNoteResult>{
 if(!capture.source&&capture.kind==='original'){
  let path='';
  try{
   const result=await dependencies.commitOriginal(async()=>{
    const available=await dependencies.availablePaths();
    path=uniqueMemoryFilePath('Inbox',suggestedNoteName(capture.body),available.occupied);
    return createNewNoteView({id:crypto.randomUUID(),path,body:capture.body,kind:capture.kind,sources:capture.sources});
   },note=>dependencies.finishTurn(capture.turnId,{status:'Saved · '+note.path,refs:note.body.length?[newNoteSourceRef(note)]:[]}));
   if(!result)throw Error('Saving');
   return {kind:'saved',...result};
  }catch(error){throw await directSaveFailure(error,path,dependencies.availablePaths);}
 }

 const source=capture.source??(capture.kind==='generated'?makeAnswerCopyReview(dependencies.dialogue,capture.turnId,capture.body):null);
 const copy=source?reviewedDialogueCopy(dependencies.dialogue,source,capture.body):{body:capture.body,kind:capture.kind,sources:structuredClone(capture.sources)};
 const name=suggestedNoteName(capture.body),pending=makePendingNoteReview({id:crypto.randomUUID(),path:`Inbox/${name}.md`,...copy},capture.turnId);
 const review=await dependencies.stageReview(pending);
 await dependencies.finishTurn(capture.turnId,{status:'Review new note'});
 return {kind:'review',review,source};
}
