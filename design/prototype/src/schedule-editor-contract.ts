import type {Task} from './task-record-contract.ts';

/** UI-shaped schedule draft; numeric inputs stay strings until save validation. */
export type ScheduleEditorDraft={id:string|null}&Omit<Pick<Task,'prompt'|'repeat'|'time'|'notify'|'days'|'date'|'monthDay'|'interval'|'unit'>,'monthDay'|'interval'>&{monthDay:string;interval:string};
export type ScheduleEditorSession=ScheduleEditorDraft&{
 expectedVersion?:number;
 creationId?:string;
 turnId:string|null;
};
export type ScheduleEditorPatch=Partial<Omit<ScheduleEditorDraft,'id'>>;
