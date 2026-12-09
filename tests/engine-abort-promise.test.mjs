import assert from 'node:assert/strict';
import test from 'node:test';
import {Engine} from '../dist/engine.js';

function fakeWorker(){
 return {
  terminated:0,
  messages:[],
  onmessage:null,
  onerror:null,
  onmessageerror:null,
  postMessage(value){this.messages.push(value);},
  terminate(){this.terminated++;},
 };
}

test('Engine.abort() returns a Promise that resolves immediately when idle, on cooperative cancel, and on worker fault',async()=>{
 const worker=fakeWorker();
 const engine=new Engine({models:[]},()=>{},worker);

 await engine.abort();

 const first=engine.generate([{role:'user',content:'first'}]);
 const firstId=worker.messages.at(-1).id;
 let settled=false;
 const abortP=engine.abort();
 const observed=abortP.then(()=>{settled=true;});
 assert.equal(settled,false);
 assert.strictEqual(engine.abort(),abortP,'re-entrant abort returns the same settlement promise');
 worker.onmessage({data:{id:firstId,type:'error',value:'Stopped'}});
 await assert.rejects(first,/Stopped/);
 await observed;
 assert.equal(settled,true);
 assert.equal(worker.terminated,0);
});

test('Engine rejects pending requests and resolves abort() when worker sends malformed null/primitive message',async()=>{
 for(const bad of [null,undefined,'oops',42]){
  const worker=fakeWorker();
  const engine=new Engine({models:[]},()=>{},worker);
  const pending=engine.generate([{role:'user',content:'hi'}]);
  const abortP=engine.abort();
  worker.onmessage({data:bad});
  await assert.rejects(pending,/Model worker stopped/);
  await abortP;
  assert.equal(worker.terminated,1);
  assert.equal(engine.failed,true);
 }
});
