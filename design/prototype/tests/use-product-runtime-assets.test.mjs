import test from 'node:test';
import assert from 'node:assert/strict';
import {createProductRuntimeSession} from '../src/product-runtime-session.ts';

const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

function hookHarness({initialController=null,prepareImpl,verifyImpl,checkVision}={}){
 const worker=Object.assign(new EventTarget(),{controller:initialController});
 let view={status:{},progress:''};
 const prepared=async role=>({role,status:'prepared',assets:1,bytes:25});
 const session=createProductRuntimeSession(value=>{view=value;},{
  prepare:prepareImpl??prepared,verify:verifyImpl??prepared,checkVision:checkVision??(async()=>{}),
 });
 const cleanup=session.observe(worker);
 return {
  render:()=>({...view,...session}),
  fireControllerChange(nextController){worker.controller=nextController;worker.dispatchEvent(new Event('controllerchange'));},
  cleanup,
 };
}

test('initial serviceWorker controllerclaim does not invalidate an in-flight acquire',async()=>{
 const prep=deferred();
 const probe=await hookHarness({initialController:null,prepareImpl:async(_role,opts)=>{opts.onProgress?.({role:'ocr',status:'progress',bytes:1,completed:0,total:1});return prep.promise;}});
 try{
  const api=probe.render();
  let preparedResult;
  const pending=api.ensure('ocr',true,{onPrepared:r=>{preparedResult=r;}});
  await Promise.resolve();
  probe.fireControllerChange({state:'activated'});
  prep.resolve({role:'ocr',ready:true});
  await pending;
  const view=probe.render();
  assert.equal(view.status.ocr,'ready');
  assert.deepEqual(preparedResult,{role:'ocr',ready:true});
  assert.equal(view.progress,'');
 }finally{probe.cleanup();}
});

test('subsequent controllerchange invalidates in-flight acquire when controller already existed',async()=>{
 const prep=deferred();
 const probe=await hookHarness({initialController:{state:'activated'},prepareImpl:async()=>prep.promise});
 try{
  const api=probe.render();
  let prepared=false;
  const pending=api.ensure('ocr',true,{onPrepared:()=>{prepared=true;}});
  await Promise.resolve();
  probe.fireControllerChange({state:'activated-v2'});
  prep.resolve({role:'ocr',ready:true});
  await assert.rejects(pending,{code:'runtime-unavailable'});
  const view=probe.render();
  assert.equal(view.status.ocr,undefined);
  assert.equal(view.progress,'');
  assert.equal(prepared,false);
 }finally{probe.cleanup();}
});

test('verify follows an active acquisition for the same role without replacing its owner',async()=>{
 const prep=deferred();
 let verifyCalled=0;
 const probe=await hookHarness({
  initialController:{state:'activated'},
  prepareImpl:async()=>prep.promise,
  verifyImpl:async()=>{verifyCalled++;throw Error('not ready yet');}
 });
 try{
  const api=probe.render();
  let prepared=false;
  const pending=api.ensure('speech',true,{onPrepared:()=>{prepared=true;}});
  await Promise.resolve();
  const checking=api.verify('speech');
  assert.equal(probe.render().status.speech,'checking');
  assert.equal(verifyCalled,0);
  prep.resolve({role:'speech',ready:true});
  await pending;
  const view=probe.render();
  assert.equal(view.status.speech,'ready');
  assert.deepEqual(await checking,{role:'speech',ready:true});
  assert.equal(prepared,true);
 }finally{probe.cleanup();}
});

test('a check during acquisition waits for a confirmed result and cannot turn a failed download into readiness',async()=>{
 const prep=deferred();
 const probe=await hookHarness({prepareImpl:()=>prep.promise});
 try{
  const api=probe.render();
  const preparing=api.ensure('speech',true);
  let state='waiting';
  const checking=api.verify('speech',{forceCheck:true}).then(()=>{state='ready';},()=>{state='failed';});
  await new Promise(resolve=>setImmediate(resolve));
  const interim=state;
  prep.reject(Error('No storage'));
  await assert.rejects(preparing,/No storage/);
  await checking;
  assert.equal(interim,'waiting');
  assert.equal(state,'failed');
 }finally{probe.cleanup();}
});

test('a replaced controller cannot complete a pending text load or leave its progress visible',async()=>{
 const gate=deferred();
 const probe=await hookHarness({initialController:{},verifyImpl:()=>gate.promise});
 try{
  const api=probe.render();
  const pending=api.ensure('text-lfm3',false);
  await Promise.resolve();
  probe.fireControllerChange({});
  const progress=probe.render().progress;
  gate.resolve({role:'text-lfm3',ready:true});
  await assert.rejects(pending,/worker changed/i);
  assert.equal(progress,'');
 }finally{probe.cleanup();}
});

test('a successful check is reused before React next paints, and invalidation revokes it immediately',async()=>{
 let count=0;
 const probe=await hookHarness({verifyImpl:async()=>{count++;return {role:'decision',ready:true};}});
 try{
  const api=probe.render();
  await api.ensure('decision',false);
  await api.ensure('decision',false);
  const before=count;
  const afterRender=probe.render();
  afterRender.invalidate('decision');
  await afterRender.ensure('decision',false);
  assert.equal(before,1);
  assert.equal(count,2);
 }finally{probe.cleanup();}
});

test('cancellation does not claim a background check, but Stop aborts a foreground load sharing it',async t=>{
 const checks=[];
 const probe=hookHarness({verifyImpl:(role,{signal})=>{
  checks.push({role,signal});
  return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
 }});
 t.after(probe.cleanup);
 const api=probe.render();
 const probeResult=api.verify('text-lfm3');
 await Promise.resolve();
 assert.equal(api.cancel(),false);
 assert.equal(probe.render().progress,'');
 const load=api.ensure('text-lfm3',false);
 assert.match(probe.render().progress,/Checking/);
 assert.equal(checks.length,1);
 assert.equal(api.cancel(),true);
 assert.equal(checks[0].signal.aborted,true);
 await Promise.all([assert.rejects(probeResult,{code:'stopped'}),assert.rejects(load,{code:'stopped'})]);
 assert.equal(probe.render().status['text-lfm3'],'unavailable');
 assert.equal(probe.render().progress,'');
});

test('invalidation cancels foreground and background checks only in the requested scope',async t=>{
 const signals=new Map();
 const pending=(role,{signal})=>{
  signals.set(role,signal);
  return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
 };
 const probe=hookHarness({prepareImpl:pending,verifyImpl:pending});
 t.after(probe.cleanup);
 const api=probe.render();
 const work=[api.ensure('speech',true),api.ensure('ocr',false),api.verify('decision')];
 await Promise.resolve();
 api.invalidate('ocr');
 assert.deepEqual([...signals.values()].map(signal=>signal.aborted),[false,true,false]);
 assert.match(probe.render().progress,/speech/);
 api.invalidate();
 assert.equal([...signals.values()].every(signal=>signal.aborted),true);
 assert.equal(probe.render().progress,'');
 assert.deepEqual(probe.render().status,{});
 await Promise.all(work.map(task=>assert.rejects(task,/Stopped/)));
});

test('Vision preflight blocks network preparation on failure, external Stop and controller replacement',async t=>{
 let starts=0;
 const preflight=deferred();
 const probe=hookHarness({initialController:{},checkVision:()=>preflight.promise,prepareImpl:async()=>{starts++;}});
 t.after(probe.cleanup);
 const api=probe.render();
 const stop=new AbortController();
 const first=api.ensure('vision',true,{signal:stop.signal});
 await Promise.resolve();
 stop.abort();
 const second=api.ensure('vision',true);
 await Promise.resolve();
 probe.fireControllerChange({});
 preflight.resolve();
 await assert.rejects(first,{code:'stopped'});
 await assert.rejects(second,{code:'runtime-unavailable'});
 const unavailable=hookHarness({checkVision:async()=>{throw Error('No adapter');},prepareImpl:async()=>{starts++;}});
 t.after(unavailable.cleanup);
 await assert.rejects(unavailable.render().ensure('vision',true),/No adapter/);
 assert.equal(unavailable.render().status.vision,'unavailable');
 assert.equal(starts,0);
});

test('only a typed cache miss marks a runtime missing and a forced successful check replaces the failure',async t=>{
 const errors=[Error('Runtime not prepared'),Object.assign(Error('cache miss'),{code:'runtime-not-prepared'})];
 let attempts=0;
 const probe=hookHarness({verifyImpl:async role=>{
  const error=errors[attempts++];
  if(error)throw error;
  return {role,status:'prepared',assets:1,bytes:42};
 }});
 t.after(probe.cleanup);
 const api=probe.render();
 await assert.rejects(api.verify('decision'),/Runtime not prepared/);
 assert.equal(probe.render().status.decision,'unavailable');
 await assert.rejects(api.verify('decision'),/cache miss/);
 assert.equal(probe.render().status.decision,'missing');
 await api.verify('decision');
 await api.verify('decision');
 assert.equal(attempts,3);
 await api.verify('decision',{forceCheck:true});
 assert.equal(attempts,4);
 assert.equal(probe.render().status.decision,'ready');
});

test('cancel aborts all concurrent role acquisitions',async()=>{
 const signals=[];
 const gates=new Map();
 const probe=await hookHarness({
  initialController:{state:'activated'},
  prepareImpl:async(role,opts)=>{
   signals.push(opts.signal);
   const d=deferred();
   gates.set(role,d);
   opts.signal.addEventListener('abort',()=>d.reject(Error('Stopped')));
   return d.promise;
  }
 });
 try{
  const api=probe.render();
  const p1=api.ensure('ocr',true);
  const p2=api.ensure('speech',true);
  await Promise.resolve();
  assert.equal(api.cancel(),true);
  assert.equal(signals.length,2);
  assert.equal(signals.every(s=>s.aborted),true);
  await assert.rejects(p1,/Stopped/);
  await assert.rejects(p2,/Stopped/);
 }finally{probe.cleanup();}
});
