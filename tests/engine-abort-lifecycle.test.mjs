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

test('second abort within 2.5s hard-terminates a hung follow-up generate after first cooperative cancel',async()=>{
 const worker=fakeWorker();
 const engine=new Engine({models:[]},()=>{},worker);

 // First generate cancelled cooperatively right away.
 const first=engine.generate([{role:'user',content:'first'}]);
 const firstId=worker.messages[0].id;
 engine.abort();
 worker.onmessage({data:{id:firstId,type:'error',value:'Stopped'}});
 await assert.rejects(first,/Stopped/);
 assert.equal(worker.terminated,0);

 // Second generate starts immediately (< 2.5s) and hangs (never replies to abort).
 const second=engine.generate([{role:'user',content:'second'}]);
 engine.abort();
 await assert.rejects(second,/Stopped/);
 assert.equal(worker.terminated,1);
 assert.equal(engine.failed,true);
});

test('worker onerror and onmessageerror terminate the worker and reject pending requests',async()=>{
 for(const hook of ['onerror','onmessageerror']){
  const worker=fakeWorker();
  const engine=new Engine({models:[]},()=>{},worker);
  const pending=engine.generate([{role:'user',content:'hi'}]);
  worker[hook]({message:'boom'});
  await assert.rejects(pending,/Model worker stopped/);
  assert.equal(worker.terminated,1);
  assert.equal(engine.failed,true);
 }
});
