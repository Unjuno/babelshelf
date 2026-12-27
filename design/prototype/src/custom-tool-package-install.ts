import {customToolPaths,type CustomToolSourceRecord} from './custom-tool-types.ts';
import type {NoteView} from './knowledge-contract.ts';
import {addToolToActiveProfile} from './harness-profile-review.ts';
import type {ReviewedFileSaver} from './reviewed-file-save.ts';

type InstallOptions={
 files:readonly CustomToolSourceRecord[];
 id:string;
 readFolders:()=>Promise<string[]>;
 saver:Pick<ReviewedFileSaver,'save'>;
 settleWrites:()=>Promise<void>;
 refreshSnapshot:()=>Promise<NoteView[]>;
 setNotes:(change:NoteView[]|((notes:NoteView[])=>NoteView[]))=>void;
 flush:()=>Promise<void>;
};

/** Persist a validated package pair and activate it in the same local write. */
export async function installCustomToolPackage(options:InstallOptions){
 const {directory:folder,skill,entry}=customToolPaths(options.id);
 const expected=new Set([skill,entry]);
 if(options.files.length!==2||options.files.some(file=>!expected.delete(file.path))||expected.size)throw Error('Invalid tool package files');
 return options.saver.save(async()=>{
  await options.settleWrites();
  const current=await options.refreshSnapshot(),key=folder.toLowerCase(),folders=await options.readFolders();
  const occupied=current.some(note=>note.path.toLowerCase()===key||note.path.toLowerCase().startsWith(key+'/'))||folders.some(path=>path.toLowerCase()===key||path.toLowerCase().startsWith(key+'/'));
  if(occupied)throw Error('Tool folder already exists · choose another ID');
  const created:NoteView[]=options.files.map(file=>({id:crypto.randomUUID(),path:file.path,body:file.body,version:1,history:[],kind:'original',sources:[]}));
  options.setNotes(latest=>addToolToActiveProfile([...latest,...created],options.id));
  await options.flush();
  return created[0];
 },async()=>{});
}
