/** Limit decoded bytes even when a server omits or understates Content-Length. */
export class InvalidJsonResponse extends Error {
 constructor(){super('Invalid JSON response');}
}

export async function readBoundedJson(response:Response,limit:number,signal:AbortSignal):Promise<unknown>{
 const body=response.body;
 if(!body)throw new InvalidJsonResponse();
 const cancel=()=>{void body.cancel().catch(()=>{});};
 if(signal.aborted){cancel();signal.throwIfAborted();}
 if(!Number.isSafeInteger(limit)||limit<1||Number(response.headers.get('content-length'))>limit){
  cancel();
  throw new InvalidJsonResponse();
 }
 const reader=body.getReader(),chunks:Uint8Array[]=[];
 const stop=()=>{void reader.cancel().catch(()=>{});};
 signal.addEventListener('abort',stop,{once:true});
 let total=0;
 try{
  for(;;){
   const chunk=await reader.read();
   signal.throwIfAborted();
   if(chunk.done)break;
   total+=chunk.value.byteLength;
   if(total>limit){stop();throw new InvalidJsonResponse();}
   if(chunk.value.byteLength)chunks.push(chunk.value);
  }
 }finally{
  signal.removeEventListener('abort',stop);
  reader.releaseLock();
 }
 const bytes=new Uint8Array(total);
 let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
 catch{throw new InvalidJsonResponse();}
}
