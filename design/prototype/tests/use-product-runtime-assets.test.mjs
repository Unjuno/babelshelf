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

test('a diagnostic check shares preparation through first claim and counts no downloads of its own',async t=>{
 const prep=deferred(),seen=[];
 let transfer,checks=0;
 const probe=hookHarness({prepareImpl:(_,opts)=>{transfer=opts;return prep.promise;},verifyImpl:async()=>{checks++;}});
 t.after(probe.cleanup);
 const api=probe.render();
 const owner=api.ensure('speech',true,{onPrepared:r=>seen.push(r.downloadedBytes)});
 await Promise.resolve();
 const stop=new AbortController();
 const canceled=api.ensure('speech',false,{signal:stop.signal,onProgress:()=>seen.push('late'),onPrepared:()=>seen.push('late')});
 const joined=api.ensure('speech',false,{forceCheck:true,onProgress:p=>seen.push(p.bytes),onPrepared:r=>seen.push(r.downloadedBytes)});
 stop.abort();
 await assert.rejects(canceled,{code:'stopped'});
 probe.fireControllerChange({});
 transfer.onProgress({role:'speech',status:'progress',bytes:10,completed:0,total:1});
 prep.resolve({role:'speech',status:'prepared',assets:1,bytes:25,downloadedBytes:25});
 await Promise.all([owner,joined]);
 assert.equal(transfer.signal.aborted,false);
 assert.equal(checks,0);
 assert.deepEqual(seen,[10,25,0]);
 assert.equal(probe.render().status.speech,'ready');
});

test('leaving a shared background check releases foreground Stop and preserves the real failure',async t=>{
 const gate=deferred();
 const probe=hookHarness({verifyImpl:()=>gate.promise});
 t.after(probe.cleanup);
 const api=probe.render(),stop=new AbortController();
 const background=api.verify('ocr');
 const first=api.ensure('ocr',false,{signal:stop.signal});
 const second=api.ensure('ocr',false,{onPrepared:()=>assert.fail('not ready')});
 stop.abort();
 await assert.rejects(first,{code:'stopped'});
 assert.match(probe.render().progress,/Checking/);
 gate.reject(Error('worker unavailable'));
 await Promise.all([background,second].map(p=>assert.rejects(p,/worker unavailable/)));
 assert.equal(probe.render().status.ocr,'unavailable');
 const next=deferred(),controller=new AbortController();
 const other=hookHarness({verifyImpl:()=>next.promise});
 t.after(other.cleanup);
 const check=other.render().verify('ocr');
 const load=other.render().ensure('ocr',false,{signal:controller.signal});
 controller.abort();
 await assert.rejects(load,{code:'stopped'});
 assert.equal(other.render().cancel(),false);
 assert.equal(other.render().progress,'');
 next.resolve({role:'ocr',status:'prepared',assets:1,bytes:25});
 await check;
});

test('first controller sends one preparation message even when Full cycle begins during install',{timeout:5000},async t=>{
 const container=Object.assign(new EventTarget(),{controller:null});
 const previous=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{serviceWorker:container}});
 t.after(()=>{if(previous)Object.defineProperty(globalThis,'navigator',previous);else delete globalThis.navigator;});
 const session=createProductRuntimeSession(()=>{});
 t.after(session.observe(container));
 const messages=[],progress=[];
 const owner=session.ensure('text-lfm3',true);
 await Promise.resolve();
 const check=session.ensure('text-lfm3',false,{signal:new AbortController().signal,onProgress:p=>progress.push(p.bytes)});
 container.controller={postMessage({type,acquire,role},[port]){
  messages.push([type,acquire,role]);
  port?.postMessage({role,status:'progress',bytes:10,completed:0,total:1});
  port?.postMessage({role,status:'prepared',bytes:20,assets:1,downloadedBytes:20});
  port?.close();
 }};
 container.dispatchEvent(new Event('controllerchange'));
 await Promise.all([owner,check]);
 assert.deepEqual(messages,[['prepare-product-assets',true,'text-lfm3']]);
 assert.deepEqual(progress,[10]);
});
