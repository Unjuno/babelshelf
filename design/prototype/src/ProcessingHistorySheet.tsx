import type {ActivityRecord} from './activity-contract.ts';
import {activityLabel,activityStatus} from './harness-activity.ts';
import {processingName} from './processing-history.ts';

type ProcessingHistorySheetProps={
 records:readonly ActivityRecord[];
 activeIds:ReadonlySet<string>;
 onRefresh:()=>void;
 onClose:()=>void;
};

const lifecycleTools=new Set(['decision.prepare','decision.load','decision.unload','ocr.prepare','model.prepare','model.load','model.unload','model.test','speech.prepare']);

export function ProcessingHistorySheet({records,activeIds,onRefresh,onClose}:ProcessingHistorySheetProps){
 return <div className="schedule-form creation-form schedule-form--task">
  <div className="task-fields">
   {records.length?records.map(activity=><details className="activity-entry" key={activity.id}>
    <summary>{lifecycleTools.has(activity.tool)?activityLabel(activity.tool)+' · ':''}{processingName(activity)} · {activityStatus(activity,activeIds.has(activity.id))}</summary>
    <div className="source-revision">{activityLabel(activity.tool)} · {new Date(activity.startedAt).toLocaleString()}</div>
    <div className="source-revision">Input</div>
    <pre className="activity-data">{JSON.stringify(activity.input,null,2)}</pre>
    {activity.output!==undefined&&<><div className="source-revision">{(activity.output as any)?.reviewRequired===true?'Result · review required':'Result'}</div><pre className="activity-data">{JSON.stringify(activity.output,null,2)}</pre></>}
    {activity.error&&<div className="file-body">{activity.error.message}</div>}
   </details>):<div className="empty-state">No processing history</div>}
  </div>
  <div className="action-row"><button className="quiet-button" onClick={onRefresh}>Refresh</button><button className="quiet-button" onClick={onClose}>Close</button></div>
 </div>;
}
