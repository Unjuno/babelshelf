import {UNVERIFIED_ANSWER_PREFIX} from './dialogue-contract.ts';
// Presentation only. Preserve canonical errors and detailed operation receipts.
export function runtimeStatus(value:string,request=''):string{
 if(needsModelSettings(value))return value.replace(' · Settings','');
 if(/^(?:Invalid (?:calculation candidate|candidate source(?: (?:shape|index|unit))?|candidate quote)|Candidate quote (?:not found|must be unique))$/.test(value))return 'Could not prepare calculation · check values';
 if(/^Invalid model (?:JSON|action)(?: · retry)?$/i.test(value))return /[?？]\s*\S/u.test(request)?'Could not understand · try one request at a time':'Could not understand · try again';
 const partial=UNVERIFIED_ANSWER_PREFIX+' ';
 const prefix=value.startsWith(partial)?partial:'';
 const reason=value.slice(prefix.length);
 if(/^No text-generation progress for \d+ seconds?[\s\S]*model stopped[\s\S]*$/i.test(reason)){
  return prefix?prefix+'Text generation stalled · reload the model to retry':'Text generation stalled · any partial answer is unverified';
 }
 if(/^(?:Generation time budget reached|Text generation timed out after \d+ seconds?[\s\S]*)$/i.test(reason))return prefix+'Generation time limit reached · try a shorter request';
 if(/^Text token count timed out after \d+ seconds?[\s\S]*$/i.test(value))return 'Model check timed out · reload the model to retry';
 return /^(?:Error:\s*)?(?:GPU disconnected\b|the GPU device was lost\b|GPU device (?:was )?lost\b|DXGI_ERROR_DEVICE_(?:HUNG|REMOVED|RESET)\b)/i.test(value)?'GPU unavailable':value;
}
// Navigation only: neither prepare assets nor retry the retained request.
export function needsModelSettings(value:string){return /^(?:Model not prepared|Model not configured)(?: · Settings)?$/.test(value);}
