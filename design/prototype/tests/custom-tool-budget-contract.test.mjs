import assert from 'node:assert/strict';
import test from 'node:test';
import {runCustomToolSource} from '../src/custom-tool-runtime.ts';

test('host runtime preserves Tool entry must be synchronous error and enforces cumulative CPU budget across capabilities',async()=>{
 const originalWorker=globalThis.Worker;
 let lastRunMessage;
 class FakeWorker{
  onmessage=null;
  onerror=null;
  terminated=false;
  postMessage(message){
   if(message.type==='run'){
    lastRunMessage=message;
    queueMicrotask(()=>{
     if(message.code.includes('async')){
      this.onmessage?.({data:{type:'running'}});
      this.onmessage?.({data:{type:'error',message:'Tool entry must be synchronous'}});
      return;
     }
     // Simulate a tool consuming 60ms of CPU, calling time.now, then consuming another 60ms with timeoutMs=80.
     this.onmessage?.({data:{type:'running'}});
     setTimeout(()=>{
      if(this.terminated)return;
      this.onmessage?.({data:{type:'capability',requestId:0,capability:'time.now',query:'now'}});
     },60);
    });
   }else if(message.type==='capability-result'){
    setTimeout(()=>{
     if(this.terminated)return;
     // Call another capability after consuming >20ms more CPU (total > 80ms).
     this.onmessage?.({data:{type:'capability',requestId:1,capability:'time.now',query:'now'}});
    },50);
   }
  }
  terminate(){this.terminated=true;}
 }
 globalThis.Worker=FakeWorker;
 try{
  await assert.rejects(
   runCustomToolSource({code:'async () => 1',input:{},capabilities:[],maxResultBytes:512}),
   /Tool entry must be synchronous/,
  );
  assert.equal(lastRunMessage.maxResultBytes,512);

  await assert.rejects(
   runCustomToolSource({
    code:'({capabilities}) => capabilities.timeNow()',
    input:{},
    capabilities:['time.now'],
    timeoutMs:80,
    host:{now:()=>({iso:'2026-12-06T00:00:00.000Z',timezone:'UTC',local:'2026-12-06 00:00:00'})},
   }),
   /Custom tool time limit exceeded/,
  );
 }finally{
  globalThis.Worker=originalWorker;
 }
});
