// @ts-expect-error Shared canonical source validator.
import {validateRefs} from '../../../dist/core.js';

function validateWithMap(byId:Map<string,any>,refs:unknown){
 if(!Array.isArray(refs))throw Error('Invalid backup source reference');
 if(!refs.length)return;
 const subset:any[]=[],seen=new Set<string>();
 const include=(id:unknown)=>{
  if(typeof id!=='string'||seen.has(id))return;
  const note=byId.get(id);
  if(!note)return;
  seen.add(id);
  subset.push({...note,state:'active'});
  if(note.mediaSource&&typeof note.mediaSource.id==='string')include(note.mediaSource.id);
 };
 for(const ref of refs){
  if(!ref||typeof ref!=='object'||Array.isArray(ref))throw Error('Invalid backup source reference');
  include((ref as {noteId?:unknown}).noteId);
 }
 if(!validateRefs(subset,refs).ok)throw Error('Invalid backup source reference');
}

/** Build a reusable historical source validator for a fixed snapshot of notes. */
export function createHistoricalSourceRefsValidator(notes:readonly any[]){
 const byId=new Map<string,any>();
 for(const note of notes)byId.set(note.id,note);
 return (refs:unknown)=>validateWithMap(byId,refs);
}

/** Archival byte proof only. Withdrawal must not erase historical references;
 * this projection never makes a record eligible for current model evidence. */
export function validateHistoricalSourceRefs(notes:any[],refs:unknown){
 if(!Array.isArray(refs))throw Error('Invalid backup source reference');
 if(!refs.length)return;
 createHistoricalSourceRefsValidator(notes)(refs);
}
