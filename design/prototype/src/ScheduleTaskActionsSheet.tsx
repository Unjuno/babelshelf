import {Clock,FileText,Play,Trash} from '@phosphor-icons/react';
import type {TaskView} from './useTasks';

export type ScheduleTaskActionsSheetProps={
 task:Pick<TaskView,'id'|'title'|'nextAt'>|null;
 run:{label:string;disabled:boolean;status?:string;context?:string};
 actions:{editDisabled:boolean;skipDisabled:boolean;deleteDisabled:boolean};
 onRun:(id:string)=>void;
 onEdit:()=>void;
 onSkip:()=>void;
 onHistory:()=>void;
 onOpenFile:()=>void;
 onDelete:()=>void;
 onClose:()=>void;
};

export function ScheduleTaskActionsSheet({task,run,actions,onRun,onEdit,onSkip,onHistory,onOpenFile,onDelete,onClose}:ScheduleTaskActionsSheetProps){
 return <div className="item-menu">
  {task&&<>
   {run.status&&<div className="source-revision" role="status">{run.status}</div>}
   <button className="settings-action" disabled={run.disabled} onClick={()=>onRun(task.id)}>{run.label}<Play size={19}/></button>
   {run.context&&<div className="source-revision" role={!task.nextAt?'status':undefined}>{run.context}</div>}
   <button className="settings-action" disabled={actions.editDisabled} onClick={onEdit}>Edit schedule</button>
   <button className="settings-action" disabled={actions.skipDisabled} onClick={onSkip}>Skip occurrence</button>
   <button className="settings-action" onClick={onHistory}>History<Clock size={19}/></button>
   <button className="settings-action" onClick={onOpenFile}>Open file<FileText size={19}/></button>
   <button className="settings-action danger-button" disabled={actions.deleteDisabled} onClick={onDelete}>Delete schedule<Trash size={19}/></button>
  </>}
  <button className="quiet-button" onClick={onClose}>Close</button>
 </div>;
}
