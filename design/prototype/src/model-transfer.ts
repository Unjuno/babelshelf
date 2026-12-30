// Shared by the generated worker, both downloaders and the setup estimate.
// This is also the persisted range alignment. Changes require migration review.
export const MODEL_RANGE_BYTES=16*1024*1024;

export function* modelRanges(bytes:number,offset=0){
 if(!Number.isSafeInteger(bytes)||bytes<=0||!Number.isSafeInteger(offset)||offset<0||offset>bytes||offset%MODEL_RANGE_BYTES!==0)throw Error('Invalid model range');
 for(let start=offset;start<bytes;start+=MODEL_RANGE_BYTES){
  const expected=Math.min(bytes-start,MODEL_RANGE_BYTES),end=start+expected-1;
  yield {start,end,expected,request:`bytes=${start}-${end}`,range:`bytes ${start}-${end}/${bytes}`};
 }
}

/** A direct writer may leave a torn tail. A whole-file writer can only
 * resume a fully committed, aligned range. Neither proves content identity. */
export function pinnedResumeOffset(size:number,expected:number,directWriter:boolean){
 if(!Number.isSafeInteger(expected)||expected<=MODEL_RANGE_BYTES||
    !Number.isSafeInteger(size)||size<=0||size>=expected)return 0;
 const aligned=size-size%MODEL_RANGE_BYTES;
 return directWriter||size===aligned?aligned:0;
}

export function isQuotaExceeded(error:unknown){
 if(!error||typeof error!=='object')return false;
 const {name,message}=error as {name?:unknown;message?:unknown};
 return name==='QuotaExceededError'||/would cause the application to exceed its storage quota/i.test(String(message??''));
}
