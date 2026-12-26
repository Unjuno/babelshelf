import test from 'node:test';
import assert from 'node:assert/strict';
import {createAppUpdate,refreshAppVersion} from '../src/offline-shell.ts';

function fixture(){
 const container=new EventTarget();
 const registration={active:null,waiting:null,installing:null};
 const activated=[];
 const makeWorker=name=>{
  const worker=new EventTarget();worker.state='installed';
  worker.postMessage=message=>{
   assert.deepEqual(message,{type:'activate-update'});activated.push(name);
   registration.waiting=null;registration.active=worker;worker.state='activated';
   container.controller=worker;worker.dispatchEvent(new Event('statechange'));
  };
  return worker;
 };
 registration.waiting=makeWorker('staged');
 return {container,registration,activated,makeWorker};
}
test('a delayed registration and Update share one deadline without activating a stale worker',async t=>{
 t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
 const {container,registration,activated}=fixture();
 const drain=()=>new Promise(resolve=>setImmediate(resolve));
 let complete,outcome='pending';
 container.getRegistration=()=>new Promise(resolve=>setTimeout(()=>resolve(registration),35));
 registration.update=()=>new Promise(resolve=>{complete=resolve;});
 const check=createAppUpdate(container,60);
 const task=check.getRegistration().then(check.update).then(value=>{outcome=value;},error=>{outcome=error.message;});
 t.mock.timers.tick(35);
 await drain();
 assert.equal(typeof complete,'function');
 t.mock.timers.tick(24);
 await drain();
 assert.equal(outcome,'pending');
 t.mock.timers.tick(1);
 await drain();
 assert.match(outcome,/Update timed out/);
 complete();
 await task;
 await drain();
 assert.deepEqual(activated,[]);
});

test('Update recovers from an indefinitely blocked registration lookup on a later explicit retry',async t=>{
 t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
 const {container,registration,activated}=fixture();
 container.getRegistration=()=>new Promise(()=>{});
 const check=createAppUpdate(container,60);
 const task=assert.rejects(check.getRegistration(),/Update timed out/);
 t.mock.timers.tick(60);
 await task;
 assert.deepEqual(activated,[]);
 container.getRegistration=async()=>registration;
 registration.update=async()=>{};
 const retry=createAppUpdate(container,60);
 assert.equal(await retry.update(await retry.getRegistration()),'Updated');
 assert.deepEqual(activated,['staged']);
});

test('refresh checks the server before activating an older staged build',async()=>{
 const {container,registration,activated,makeWorker}=fixture();let checks=0;
 registration.update=async()=>{checks++;registration.waiting=makeWorker('latest');};
 assert.equal(await refreshAppVersion(registration,container,100),'Updated');
 assert.equal(checks,1);assert.deepEqual(activated,['latest']);
 assert.equal(container.controller,registration.active);
});
test('unchanged staged build activates after a successful freshness check',async()=>{
 const {container,registration,activated}=fixture();registration.update=async()=>{};
 assert.equal(await refreshAppVersion(registration,container,100),'Updated');
 assert.deepEqual(activated,['staged']);
});
test('stalled freshness check does not claim or activate a latest build and can be retried',async()=>{
 const {container,registration,activated}=fixture();registration.update=()=>new Promise(()=>{});
 await assert.rejects(refreshAppVersion(registration,container,10),/Update timed out/);
 assert.deepEqual(activated,[]);assert.equal(registration.waiting.state,'installed');
 registration.update=async()=>{};
 assert.equal(await refreshAppVersion(registration,container,100),'Updated');
});
