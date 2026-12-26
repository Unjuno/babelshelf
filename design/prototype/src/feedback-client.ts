import {readBoundedJson} from './bounded-json-response.ts';
import {isPlainRecord} from './record-shape.ts';

export type FeedbackCategory='bug'|'idea'|'usability'|'other';
type Delivery={sent:boolean;status:string};

export function feedbackEndpoint(product?:string,shared?:string){
 if(product!==undefined&&shared!==undefined&&product.trim()!==shared.trim())
  throw Error('Conflicting VITE_FEEDBACK_API_URL values in the app and product environments');
 return (product??shared??'https://babelshelf-feedback-api.unjuno-org.workers.dev/v1/feedback').trim();
}

const errorCodes=new Set(['not-found','origin-not-allowed','method-not-allowed','json-required','invalid-feedback','feedback-too-large','feedback-unavailable']);
const unconfirmed:Delivery=Object.freeze({sent:false,status:'Delivery unconfirmed · Your draft is unchanged.'});

/** Only the explicit fields of the reviewed form may cross this boundary.
 * Never retry a write after an ambiguous response or a timeout. */
export async function sendFeedback(input:{
 endpoint:string;online:boolean;category:FeedbackCategory;message:string;build:string;signal:AbortSignal;
},fetcher:typeof fetch=fetch):Promise<Delivery>{
 const {endpoint,online,category,build,signal}=input,message=input.message.trim();
 if(!endpoint||!online||!message||signal.aborted)return {sent:false,status:'Not sent · Check your message and connection.'};
 const controller=new AbortController(),stop=()=>controller.abort();
 signal.addEventListener('abort',stop,{once:true});
 const timeout=setTimeout(stop,30000);
 try{
  const response=await fetcher(endpoint,{
   method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',
   headers:{'content-type':'application/json'},signal:controller.signal,
   body:JSON.stringify({category,message,build:build.slice(0,64)})
  });
  const failure=response.headers.get('X-BabelShelf-Failure');
  if(failure){
   void response.body?.cancel().catch(()=>{});
   if(failure==='method'&&response.status===405)return {sent:false,status:'App blocked feedback (405) · Check for an app update. Your draft is unchanged.'};
   if(failure==='offline')return {sent:false,status:'Not sent · Turn Online on to send feedback.'};
   return unconfirmed;
  }
  const receipt=await readBoundedJson(response,4096,controller.signal).catch(()=>undefined);
  if(controller.signal.aborted)return unconfirmed;
  if(!response.ok){
   const code=isPlainRecord(receipt)&&typeof receipt.error==='string'&&errorCodes.has(receipt.error)?' · '+receipt.error:'';
   return {sent:false,status:`Could not send · Feedback service returned ${response.status}${code} · Your draft is unchanged.`};
  }
  const type=response.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase();
  if(type!=='application/json'||!isPlainRecord(receipt)||receipt.ok!==true||'error' in receipt)return unconfirmed;
  return {sent:true,status:'Sent · saved for product development'};
 }catch{return unconfirmed;}
 finally{clearTimeout(timeout);signal.removeEventListener('abort',stop);}
}
