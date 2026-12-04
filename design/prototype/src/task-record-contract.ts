/** Shared schedule and notification record shapes. Runtime validation stays in task-records.ts. */
export type ScheduleRule={repeat:string;time:string;days:number[];date:string;monthDay:number;interval:number;unit:string};

export type Task=ScheduleRule&{timezone:string;enabled:boolean;notify:boolean;prompt:string};

export type NoticeData={taskId:string;taskRevision:number;runId:string;runRevision?:number;attempt?:number;title:string;body:string;createdAt:string;read:boolean};
