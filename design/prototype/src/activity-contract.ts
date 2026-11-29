export type Json=null|boolean|number|string|Json[]|{[key:string]:Json};
export type ActivityRecord<TTool extends string=string>={schema:1;id:string;tool:TTool;input:Json;startedAt:string;status:'running'|'succeeded'|'failed'|'stopped';finishedAt?:string;output?:Json;error?:{code:string;message:string}};
