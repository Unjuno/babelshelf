import type {DecimalReceipt} from './tools/math.calculate/decimal-receipt.ts';
import type {SourceRef} from './source-reference-contract.ts';
import type {InferenceMeasurements} from './inference-measurements-contract.ts';

export type RunStatus='running'|'succeeded'|'failed'|'stopped'|'missed'|'interrupted'|'skipped';
export type RunDiagnostic={stage:'answer-validation'|'model-acquisition'|'generation';reason:string;candidate?:string;model?:{id:string;revision?:string;runtime?:string};inference?:InferenceMeasurements};
export type RunAttemptReceipt={attempt:number;status:RunStatus;startedAt:string;finishedAt?:string;answer?:string;error?:string;diagnostic?:RunDiagnostic;inference?:InferenceMeasurements;model?:RunData['model'];sources?:SourceRef[];calculation?:DecimalReceipt};
export type RunData={taskId:string;taskRevision:number;definition:string;dueAt:string;attempt:number;owner:string;leaseUntil:string;status:RunStatus;startedAt:string;manualRerun?:true;finishedAt?:string;prompt:string;answer?:string;error?:string;sources?:SourceRef[];calculation?:DecimalReceipt;model?:{id:string;revision?:string;runtime:string};diagnostic?:RunDiagnostic;inference?:InferenceMeasurements;attemptHistory?:RunAttemptReceipt[]};

/** Ephemeral result accepted by the schedule-run completion transaction. */
export type RunCompletion={status:'succeeded'|'failed'|'stopped'|'skipped';answer?:string;error?:string;sources?:SourceRef[];calculation?:DecimalReceipt;model?:RunData['model'];recovery?:'verbatim-source'|'citation-retry';diagnostic?:RunDiagnostic;inference?:RunDiagnostic['inference']};

/** Successful payload returned by the scheduled-answer application workflow. */
export type ScheduledRunOutput=Pick<RunCompletion,'answer'|'sources'|'calculation'|'model'|'recovery'|'diagnostic'|'inference'>&{answer:string;sources:SourceRef[]};
