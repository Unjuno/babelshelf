import test from 'node:test';
import assert from 'node:assert/strict';
import {feedbackEndpoint,sendFeedback} from '../src/feedback-client.ts';
import {readBoundedJson,InvalidJsonResponse} from '../src/bounded-json-response.ts';

const endpoint='https://feedback.example/v1/feedback';
const form=()=>({category:'idea',message:'  Local draft  ',build:'a1',endpoint,online:true,signal:new AbortController().signal});

test('the form and controlling worker resolve one endpoint including explicit opt-out',()=>{
 assert.equal(feedbackEndpoint(),'https://babelshelf-feedback-api.unjuno-org.workers.dev/v1/feedback');
 assert.equal(feedbackEndpoint(' '+endpoint),endpoint);
 assert.equal(feedbackEndpoint(undefined,endpoint),endpoint);
 assert.equal(feedbackEndpoint(endpoint,endpoint+' '),endpoint);
 assert.equal(feedbackEndpoint(''), '');
 assert.equal(feedbackEndpoint(undefined,' '),'');
 assert.throws(()=>feedbackEndpoint('different',endpoint),/Conflicting VITE_FEEDBACK_API_URL/);
 assert.throws(()=>feedbackEndpoint('',endpoint),/Conflicting VITE_FEEDBACK_API_URL/);
});

test('an explicit request sends one bounded form and never includes caller state',async()=>{
 const seen=[];
 const result=await sendFeedback({...form(),build:'a'.repeat(68),memory:'local only'},async(url,request)=>{
  seen.push(url);
  assert.equal(request.method,'POST');
  assert.equal(request.credentials,'omit');
  assert.equal(request.redirect,'error');
  assert.equal(request.referrerPolicy,'no-referrer');
  assert.equal(request.cache,'no-store');
  assert.equal(request.headers['content-type'],'application/json');
  assert.deepEqual(JSON.parse(request.body),{category:'idea',message:'Local draft',build:'a'.repeat(64)});
  return Response.json({ok:true},{status:201});
 });
 assert.deepEqual(seen,[endpoint]);assert.equal(result.sent,true);
});

test('offline, empty, cancelled and disabled drafts do not start a request',async()=>{
 let count=0;
 for(const change of [{online:false},{message:'   '},{signal:AbortSignal.abort()},{endpoint:''}]){
  assert.equal((await sendFeedback({...form(),...change},async()=>{count++;})).sent,false);
 }
 assert.equal(count,0);
});

test('no successful delivery is inferred from HTTP alone or from corrupt or oversized receipts',async()=>{
 const missing=()=>new Response(null,{status:204});
 for(const make of [missing,()=>new Response('not JSON'),()=>new Response(JSON.stringify({ok:true}),{headers:{'content-type':'text/html'}}),()=>Response.json({ok:true,error:'invalid-feedback'}),()=>Response.json({ok:'true'}),()=>Response.json({ok:true,other:'a'.repeat(4096)}),()=>Response.json({ok:true},{status:405})]){
  let sent=0;
  const result=await sendFeedback(form(),async()=>{sent++;return make();});
  assert.equal(result.sent,false);
  assert.equal(sent,1);
 }
});

test('an HTTP failure cannot inject free text into the feedback status',async()=>{
 const failure=await sendFeedback(form(),async()=>Response.json({error:'do not display remote text'},{status:503}));
 assert.match(failure.status,/503/);
 assert.doesNotMatch(failure.status,/remote text/);
 assert.equal(failure.sent,false);
});

test('cancelling during a reply cancels the response body and cannot clear the draft',async()=>{
 const controller=new AbortController();
 let cancelled=false;
 const response=new Response(new ReadableStream({pull(){controller.abort();},cancel(){cancelled=true;}},{highWaterMark:0}));
 const result=await sendFeedback({...form(),signal:controller.signal},async()=>response);
 assert.equal(result.sent,false);assert.equal(cancelled,true);
});

test('a stalled server times out without a duplicate delivery',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let calls=0;
 const pending=sendFeedback(form(),async(_url,request)=>{
  calls++;
  return new Promise((_,reject)=>request.signal.addEventListener('abort',()=>reject(request.signal.reason)));
 });
 t.mock.timers.tick(30000);
 const result=await pending;
 assert.equal(calls,1);assert.equal(result.sent,false);
 assert.match(result.status,/unconfirmed/);
});

test('JSON limits use actual UTF-8 bytes across split chunks and cancel an oversized response',async()=>{
 const bytes=new TextEncoder().encode('{"x":"駅"}');
 const response=()=>new Response(new ReadableStream({start(stream){
  stream.enqueue(bytes.slice(0,7));stream.enqueue(bytes.slice(7));stream.close();
 }}),{headers:{'content-length':'1'}});
 const signal=new AbortController().signal;
 assert.deepEqual(await readBoundedJson(response(),bytes.length,signal),{x:'駅'});
 await assert.rejects(readBoundedJson(response(),bytes.length-1,signal),InvalidJsonResponse);
 await assert.rejects(readBoundedJson(new Response(Uint8Array.of(34,255,34)),5,signal),InvalidJsonResponse);
 let cancelled=false;
 const tooBig=new Response(new ReadableStream({start(stream){stream.enqueue(bytes);},cancel(){cancelled=true;}}));
 await assert.rejects(readBoundedJson(tooBig,2,signal),InvalidJsonResponse);
 assert.equal(cancelled,true);
});
