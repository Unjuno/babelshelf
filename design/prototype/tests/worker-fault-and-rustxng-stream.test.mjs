import test from 'node:test';
import assert from 'node:assert/strict';
import {ReaderOperationClient} from '../src/reader-operation-client.ts';
import {DecisionClient} from '../src/decision-control.ts';
import {searchRustXng} from '../src/rustxng-search-client.ts';

function makeWorker(){
 const w={
  terminated:0,
  messages:[],
  onmessage:null,
  onerror:null,
  onmessageerror:null,
  postMessage(msg){w.messages.push(msg);},
  terminate(){w.terminated++;}
 };
 return w;
}

test('ReaderOperationClient retires an idle worker on onerror and spawns a fresh worker for the next call',async()=>{
 const workers=[];
 const client=new ReaderOperationClient('Speech','transcribe',()=>{const w=makeWorker();workers.push(w);return w;},()=>{});
 const p1=client.call('status');
 workers[0].onmessage({data:{id:workers[0].messages[0].id,value:{ready:true}}});
 assert.deepEqual(await p1,{ready:true});

 // Worker faults while idle (no pending request)
 workers[0].onerror();
 assert.equal(workers[0].terminated,1,'idle faulted worker must be terminated');

 // Next call must create a replacement worker instead of posting to the dead one
 const p2=client.call('status');
 assert.equal(workers.length,2);
 workers[1].onmessage({data:{id:workers[1].messages[0].id,value:{ready:true}}});
 assert.deepEqual(await p2,{ready:true});
});

test('ReaderOperationClient settles pending call and releases busy state on onmessageerror or non-object onmessage data',async()=>{
 const workers=[];
 const client=new ReaderOperationClient('Vision','describe',()=>{const w=makeWorker();workers.push(w);return w;},()=>{});

 // Case 1: onmessageerror
 const p1=client.call('status');
 workers[0].onmessageerror();
 await assert.rejects(p1,/Vision runtime failed/);
 assert.equal(workers[0].terminated,1);

 // Case 2: malformed null message payload
 const p2=client.call('status');
 workers[1].onmessage({data:null});
 await assert.rejects(p2,/Vision runtime failed/);
 assert.equal(workers[1].terminated,1);

 // Client is no longer stuck busy and accepts a fresh call
 const p3=client.call('status');
 workers[2].onmessage({data:{id:workers[2].messages[0].id,value:{ready:true}}});
 assert.deepEqual(await p3,{ready:true});
});

test('DecisionClient discards worker and rejects pending call on onmessageerror',async()=>{
 const workers=[];
 const client=new DecisionClient(()=>{const w=makeWorker();workers.push(w);return w;},()=>{});
 const p1=client.call('status');
 workers[0].onmessageerror();
 await assert.rejects(p1,/Decision runtime failed/);
 assert.equal(workers[0].terminated,1);
 assert.equal(client.working,false);

 // Fresh call succeeds on a new worker
 const p2=client.call('status');
 workers[1].onmessage({data:{id:workers[1].messages[0].id,value:{prepared:true,loaded:false}}});
 assert.deepEqual(await p2,{prepared:true,loaded:false});
});

test('searchRustXng aborts a stalled response stream promptly and cancels unread bodies on HTTP error or oversized content-length',async()=>{
 // 1. Stalled stream cancelled by caller AbortSignal
 let stalledCancelled=false;
 const stalledController=new AbortController();
 const stalledStream=new ReadableStream({
  pull(){return new Promise(()=>{});},
  cancel(){stalledCancelled=true;}
 });
 const stalledPromise=searchRustXng({
  endpoint:'https://search.example.test',query:'test',onlineMode:true,onlineSignal:true,
  signal:stalledController.signal,
  fetcher:async()=>new Response(stalledStream,{status:200,headers:{'content-type':'application/json'}})
 });
 await new Promise(r=>setTimeout(r,10));
 stalledController.abort();
 await assert.rejects(stalledPromise,err=>err?.name==='AbortError');
 assert.equal(stalledCancelled,true,'stalled stream must be cancelled on abort');

 // 2. Non-OK response cancels body
 let errorBodyCancelled=false;
 const errorStream=new ReadableStream({cancel(){errorBodyCancelled=true;}});
 await assert.rejects(
  searchRustXng({
   endpoint:'https://search.example.test',query:'test',onlineMode:true,onlineSignal:true,
   fetcher:async()=>new Response(errorStream,{status:503})
  }),
  err=>err?.code==='unavailable'
 );
 assert.equal(errorBodyCancelled,true,'non-OK response body must be cancelled');

 // 3. Oversized content-length cancels body
 let oversizeBodyCancelled=false;
 const oversizeStream=new ReadableStream({cancel(){oversizeBodyCancelled=true;}});
 await assert.rejects(
  searchRustXng({
   endpoint:'https://search.example.test',query:'test',onlineMode:true,onlineSignal:true,
   fetcher:async()=>new Response(oversizeStream,{status:200,headers:{'content-length':'999999999'}})
  }),
  err=>err?.code==='invalid_response'
 );
 assert.equal(oversizeBodyCancelled,true,'oversized response body must be cancelled');
});
