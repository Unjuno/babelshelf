import type {NoteView} from './knowledge-contract';
import type {OriginalRef} from './original-ref-contract';
import type {SavedSourceRef} from './note-provenance';
import type {MemoryPassageResult} from './memory-search-types';
import {type MemoryScope,memoryFolderEntries} from './memory-navigation';
import {CaretRight,DotsThree,FileText,FolderSimple,Plus} from '@phosphor-icons/react';
import {KeyboardInput,KeyboardTextarea} from './mobile';
import {MemoryItem} from './MemoryItem';
import {NoteSources} from './NoteSources';
import {ScheduleRunDetails} from './ScheduleRunDetails';
import type {SemanticMemorySearchState} from './memory-listing-state';

export type MemoryScreenTarget={kind:'file'|'folder';value:string;label:string;revision?:number};
type MemoryBreadcrumb={label:string;scope:MemoryScope;path:string};
type MemoryFolder=ReturnType<typeof memoryFolderEntries>[number]&{protectedItem:boolean};

type MemoryListView={
 kind:'list';
 breadcrumbs:MemoryBreadcrumb[];
 scope:MemoryScope;
 query:string;
 hasQuery:boolean;
 trashCount:number;
 canCreate:boolean;
 folders:MemoryFolder[];
 notes:NoteView[];
 semanticState:SemanticMemorySearchState;
 semanticRows:MemoryPassageResult[];
 showEmptyState:boolean;
};

type MemoryFileView={
 kind:'file';
 breadcrumbs:MemoryBreadcrumb[];
 note:NoteView;
 editing:boolean;
 editPath:string;
 editBody:string;
 editSaving:boolean;
 canTestTool:boolean;
 sourceNotes:NoteView[];
};

export type MemoryScreenView=MemoryListView|MemoryFileView;

export type MemoryScreenActions={
 onBrowse:(scope:MemoryScope,path:string)=>void;
 onCreate:()=>void;
 onOpenTrash:()=>void;
 onQueryChange:(value:string)=>void;
 onOpenFolder:(scope:MemoryScope,path:string)=>void;
 onOpenNote:(id:string,path?:string)=>void;
 onTargetActions:(target:MemoryScreenTarget)=>void;
 onEditPathChange:(path:string)=>void;
 onEditBodyChange:(body:string)=>void;
 onOpenOriginal:(original:OriginalRef)=>void;
 onReadSources:()=>Promise<NoteView[]>;
 onInspectSource:(ref:SavedSourceRef)=>void;
 onOpenHistory:()=>void;
 onTestTool:()=>void;
 onBeginEdit:(note:NoteView)=>void;
};

/** Memory's complete screen tree; data access, navigation state and file actions stay with the composition root. */
export function MemoryScreen({view,actions}:{view:MemoryScreenView;actions:MemoryScreenActions}){
 function renderBreadcrumbs(){
  return <nav className="memory-breadcrumbs" aria-label="Memory path">{view.breadcrumbs.map((crumb,index)=><span className="crumb" key={crumb.scope+crumb.path}>{index>0&&<CaretRight size={13}/>}<button aria-current={index===view.breadcrumbs.length-1?'location':undefined} onClick={()=>actions.onBrowse(crumb.scope,crumb.path)}>{crumb.label}</button></span>)}</nav>;
 }

 if(view.kind==='file'){
  const {note}=view;
  return <main className="secondary-screen">
   {renderBreadcrumbs()}
   {view.editing?<div className="edit-form"><label>Path<KeyboardInput disabled={view.editSaving} value={view.editPath} onChange={event=>actions.onEditPathChange(event.target.value)} aria-label="Markdown path" readOnly={note.managed}/></label><KeyboardTextarea aria-label="Markdown content" disabled={view.editSaving} value={view.editBody} onChange={event=>actions.onEditBodyChange(event.target.value)} rows={13}/></div>:<>
    <div className="file-heading"><FileText size={20}/><span>{note.path}</span></div>
    {note.vision&&<div className="source-revision">Vision · {note.vision.model} · {note.vision.revision.slice(0,8)}<br/>{note.vision.prompt}</div>}
    {(note.originalAsset??note.mediaSource)&&<button className="settings-action" onClick={()=>actions.onOpenOriginal((note.originalAsset??note.mediaSource)!)}>Open original<FileText size={20}/></button>}
    {note.recordType==='execution'?<ScheduleRunDetails body={note.body}/>:<div className="file-body">{note.body}</div>}
    {(note.sources?.length||note.kind==='generated')?<NoteSources key={note.id+'@'+note.version} noteId={note.id} revision={note.version} count={note.sources?.length??0} snapshot={view.sourceNotes} read={actions.onReadSources} onInspect={actions.onInspectSource}/>:null}
    {note.dialogueCopy&&<details className="dialogue-copy-origin"><summary>Copied from chat</summary>{note.dialogueCopyCoverage==='partial'&&<div className="source-revision">Source answer · partial</div>}<div className="source-revision">{note.dialogueCopy.speaker==='assistant'?'Assistant':'You'} · Message {note.dialogueCopy.turnIndex+1} · {note.dialogueCopy.edited?'Edited copy':'Original copy'} · v1</div><div className="file-body">{note.dialogueCopy.quote}</div></details>}
    <div className="file-footer"><span>v{note.version}{note.protected?' · Built-in':note.readOnly?' · Log':''}</span><button className="icon-button" aria-label="File actions" onClick={()=>actions.onTargetActions({kind:'file',value:note.id,label:note.path.split('/').at(-1)!})}><DotsThree size={23}/></button><button className="quiet-button" onClick={actions.onOpenHistory}>History</button>{/^Tools\/user\.[a-z][a-z0-9-]{0,47}\/(SKILL\.md|tool\.js)$/.test(note.path)&&<button className="quiet-button" disabled={!view.canTestTool} onClick={actions.onTestTool}>Test tool</button>}<button disabled={note.protected||note.readOnly} className="quiet-button" onClick={()=>actions.onBeginEdit(note)}>Edit</button></div>
   </>}
  </main>;
 }

 const renderListing=()=> <>{view.folders.map(entry=><MemoryItem key={entry.scope+entry.path} label={entry.label} folder protectedItem={entry.protectedItem} onOpen={()=>actions.onOpenFolder(entry.scope,entry.path)} onActions={()=>actions.onTargetActions({kind:'folder',value:entry.path,label:entry.label})}/>)}{view.notes.map(note=><MemoryItem key={note.id} label={view.hasQuery?note.path:note.path.split('/').at(-1)!} folder={false} protectedItem={!!note.protected} pathProtected={!!note.managed} onOpen={()=>actions.onOpenNote(note.id,note.path)} onActions={()=>actions.onTargetActions({kind:'file',value:note.id,label:note.path.split('/').at(-1)!,revision:note.version})}/>)}{view.semanticState==='searching'&&<div className="source-revision" role="status">Searching saved passages…</div>}{view.semanticState==='not-ready'&&<div className="source-revision" role="status">Load the selected Search model and build its index to include meaning matches · showing word matches</div>}{view.semanticState==='stale'&&<div className="source-revision" role="status">Meaning matches may be incomplete · rebuild the Search index in Settings to include recent changes</div>}{view.semanticState==='empty-index'&&<div className="source-revision" role="status">Build the Search index in Settings to include meaning matches · showing word matches</div>}{view.semanticState==='error'&&<div className="source-revision" role="status">Semantic search unavailable · showing word matches</div>}{view.semanticRows.map(hit=><button className="source-link" key={hit.noteId} onClick={()=>actions.onOpenNote(hit.noteId,hit.path)}>{hit.path??'Saved file'}<span className="result-excerpt">{hit.quote}</span><small>Meaning match</small></button>)}{view.showEmptyState&&<div className="empty-state">No files</div>}</>;

 return <main className="secondary-screen">
  <div className="page-heading"><h1>Memory</h1><div className="memory-actions"><button className="quiet-button" aria-label="Open Trash" onClick={actions.onOpenTrash}>Trash{view.trashCount?` · ${view.trashCount}`:''}</button><button className="icon-button" aria-label="New file" title={view.scope==='root'?'Open a folder':'Add'} disabled={!view.canCreate} onClick={actions.onCreate}><Plus size={22}/></button></div></div>
  {renderBreadcrumbs()}
  <KeyboardInput className="file-search" aria-label="Find files or text" placeholder="Find files or text…" value={view.query} onChange={event=>actions.onQueryChange(event.target.value)}/>
  <div className="file-tree">{renderListing()}</div>
 </main>;
}
