/** Remove only the bounded audit labels used when replaying a schedule test.
 * These labels are metadata, not part of the model's requested task. */
export function schedulePromptBody(prompt:string){
 const trimmed=prompt.trim();
 const labelled=trimmed.match(/^(?:R\d{1,3}\s+)?run\s+(?:test\s+\d{1,3}|[a-z])\s*[—–:-]\s*(.{1,160})$/iu)
  ??trimmed.match(/^(?:R\d{1,3}\s*[—–:-]\s*)(.{1,160})$/iu);
 return labelled?.[1]?.trim()||prompt;
}

/** Recognize a saved prompt echoed back as an answer in either persisted or model-facing form. */
export function isSchedulePromptEcho(answer:string,prompt:string){
 const comparable=(value:string)=>value.normalize('NFKC').replace(/^#{1,6}\s*Prompt\s*\n/iu,'').replace(/^Prompt\s*:\s*/iu,'').replace(/\s+/gu,' ').trim().replace(/[.!?。！？]+$/gu,'').toLowerCase();
 const output=comparable(answer);
 return output===comparable(prompt)||output===comparable(schedulePromptBody(prompt));
}
