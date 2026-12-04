export type VersionHistoryCorrection={
 id:string;
 beforeVersion:number;
 afterVersion:number;
 status:string;
 undoVersion?:number;
 request:string;
 canUndo:boolean;
};

export type VersionHistoryRevision={version:number;path:string;body:string};

export type VersionHistoryRecovery={id:string;revisions:readonly VersionHistoryRevision[]};

export type VersionHistoryNoteRevision=VersionHistoryRevision&{canEdit:boolean};

type VersionHistorySheetProps={
 corrections:readonly VersionHistoryCorrection[];
 recovery:readonly VersionHistoryRecovery[];
 revisions:readonly VersionHistoryNoteRevision[];
 correctionSaving:boolean;
 markdownExporting:boolean;
 onUndo:(id:string)=>void;
 onExport:(version:number)=>void;
 onEdit:(body:string)=>void;
 onClose:()=>void;
};

export function VersionHistorySheet({corrections,recovery,revisions,correctionSaving,markdownExporting,onUndo,onExport,onEdit,onClose}:VersionHistorySheetProps){
 return <div className="version-list">
  <button className="quiet-button" onClick={onClose}>Close</button>
  {corrections.map(receipt=><div className="notification-row" key={receipt.id}>
   <div className="trash-item"><span>Correction · v{receipt.beforeVersion} → v{receipt.afterVersion}</span><small>{receipt.status==='undone'?'Undone · v'+receipt.undoVersion:receipt.request}</small></div>
   <button className="quiet-button" disabled={correctionSaving||!receipt.canUndo} onClick={()=>onUndo(receipt.id)}>Undo</button>
  </div>)}
  {recovery.map(record=><details key={'backup-'+record.id}>
   <summary>Backup history · {record.revisions.length} versions</summary>
   {record.revisions.map(revision=><details key={revision.version}>
    <summary>Backup v{revision.version}</summary>
    <div className="file-heading">{revision.path}</div>
    <div className="file-body">{revision.body||'Empty'}</div>
   </details>)}
  </details>)}
  {revisions.map(revision=><details key={revision.version}>
   <summary>v{revision.version}</summary>
   <div className="file-heading">{revision.path}</div>
   <div className="file-body">{revision.body||'Empty'}</div>
   <button className="quiet-button" disabled={markdownExporting} onClick={()=>onExport(revision.version)}>Export file</button>
   {revision.canEdit&&<button className="quiet-button" onClick={()=>onEdit(revision.body)}>Edit from v{revision.version}</button>}
  </details>)}
 </div>;
}
