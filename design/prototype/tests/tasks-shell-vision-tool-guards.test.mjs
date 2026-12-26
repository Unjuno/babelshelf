import test from 'node:test';
import assert from 'node:assert/strict';
import {
 activeAppBuild,
 checkOfflineAppShell,
 enforceOfflineNetwork,
 prepareOfflineAppShell,
 subscribeOfflineShell
} from '../src/offline-shell.ts';
import {runCustomToolSource} from '../src/custom-tool-runtime.ts';

test('offline-shell isolates throwing status listeners and shares one deadline across install + controllerchange',async t=>{
 t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
 const throwingStop=subscribeOfflineShell(()=>{throw Error('listener boom');});
 let notified=0;
 const healthyStop=subscribeOfflineShell(()=>{notified++;});
 try{
  const listeners=new Map();
  const registration={
   active:{state:'activated',addEventListener(){},removeEventListener(){}},
   installing:null,
   waiting:null,
   addEventListener(){},
   removeEventListener(){}
  };
  const container={
   controller:null,
   async getRegistration(){
    await new Promise(resolve=>setTimeout(resolve,35));
    return registration;
   },
   async register(){return registration;},
   addEventListener(type,fn){listeners.set(type,fn);},
   removeEventListener(type){listeners.delete(type);}
  };
  let outcome='pending';
  const task=prepareOfflineAppShell(container,true,60).then(()=>{outcome='installed';},error=>{outcome=error.message;});
  t.mock.timers.tick(35);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(listeners.has('controllerchange'));
  t.mock.timers.tick(24);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(outcome,'pending');
  t.mock.timers.tick(1);
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(outcome,/not controlling this page/);
  assert.equal(listeners.size,0);
  await task;
  assert.ok(notified>0,'healthy listener must still be notified when an earlier listener throws');
 }finally{
  throwingStop();
  healthyStop();
 }
});

test('offline-shell guards missing MessageChannel and settles on port1.onmessageerror',async()=>{
 const OriginalMC=globalThis.MessageChannel;
 try{
  globalThis.MessageChannel=undefined;
  const worker={postMessage(){throw Error('should not be called');}};
  assert.equal(await activeAppBuild({controller:worker},50),'Unknown');
  assert.equal(await enforceOfflineNetwork(worker,50),false);

  globalThis.MessageChannel=class FakeMessageChannel{
   constructor(){
    this.port1={onmessage:null,onmessageerror:null,close(){}};
    this.port2={close(){}};
   }
  };
  const errorWorker={
   postMessage(_msg,[port2]){
    void port2;
   }
  };
  // Verify onmessageerror settles immediately instead of waiting for 5s timeout
  let capturedPort1;
  globalThis.MessageChannel=class ErroringMessageChannel{
   constructor(){
    this.port1={onmessage:null,onmessageerror:null,close(){}};
    this.port2={close(){}};
    capturedPort1=this.port1;
   }
  };
  const checkWorker={
   postMessage(){queueMicrotask(()=>capturedPort1.onmessageerror?.(new Event('messageerror')));}
  };
  const t0=Date.now();
  assert.equal(await checkOfflineAppShell(checkWorker,5000),'unknown');
  assert.equal(await activeAppBuild({controller:checkWorker},5000),'Unknown');
  assert.equal(await enforceOfflineNetwork(checkWorker,5000),false);
  assert.ok(Date.now()-t0<1000,'onmessageerror should settle immediately');
 }finally{
  globalThis.MessageChannel=OriginalMC;
 }
});

test('runCustomToolSource terminates worker on postMessage throw, onmessageerror, and capability-error postMessage throw',async()=>{
 const OriginalWorker=globalThis.Worker;
 try{
  // 1. Initial postMessage throws -> worker is terminated and signal listener removed
  let terminated=0;
  let removedListeners=0;
  globalThis.Worker=class ThrowingWorker{
   postMessage(){throw Error('clone failure');}
   terminate(){terminated++;}
  };
  const fakeSignal={
   aborted:false,
   addEventListener(){},
   removeEventListener(){removedListeners++;}
  };
  await assert.rejects(
   ()=>runCustomToolSource({code:'export default ()=>1;',input:{},capabilities:[],signal:fakeSignal}),
   /Custom tool runtime could not start/
  );
  assert.equal(terminated,1);
  assert.equal(removedListeners,1);

  // 2. onmessageerror settles immediately and terminates worker
  terminated=0;
  globalThis.Worker=class MessageErrorWorker{
   postMessage(){queueMicrotask(()=>this.onmessageerror?.(new Event('messageerror')));}
   terminate(){terminated++;}
  };
  await assert.rejects(
   ()=>runCustomToolSource({code:'export default ()=>1;',input:{},capabilities:[]}),
   /Invalid custom tool worker message/
  );
  assert.equal(terminated,1);

  // 3. capability-error postMessage throw settles cleanly without unhandled rejection
  terminated=0;
  globalThis.Worker=class CapabilityErrorThrowWorker{
   postMessage(msg){
    if(msg.type==='run'){
     queueMicrotask(()=>this.onmessage?.({data:{type:'capability',requestId:1,capability:'time.now',query:''}}));
    }else if(msg.type==='capability-error'){
     throw Error('worker gone');
    }
   }
   terminate(){terminated++;}
  };
  await assert.rejects(
   ()=>runCustomToolSource({
    code:'export default ()=>1;',
    input:{},
    capabilities:['time.now'],
    host:{now(){throw Error('clock broken');}}
   }),
   /Custom tool runtime could not start/
  );
  assert.equal(terminated,1);
 }finally{
  globalThis.Worker=OriginalWorker;
 }
});
