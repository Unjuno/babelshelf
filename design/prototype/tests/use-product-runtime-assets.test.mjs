import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const sourceUrl=new URL('../src/use-product-runtime-assets.ts',import.meta.url);
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

async function hookHarness({initialController=null,prepareImpl,verifyImpl}={}){
 const source=stripTypeScriptTypes((await readFile(sourceUrl,'utf8')).replace(/^import .*;\s*$/gm,'').replace('export function useProductRuntimeAssets','function useProductRuntimeAssets'));
 const states=[],refs=[],effects=[];let cursor=0,result;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useCallback=(fn)=>fn;
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((value,i)=>Object.is(value,previous.deps[i])))return;effects.push(()=>{previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};});};
 const listeners=new Map();
 const serviceWorker={controller:initialController,addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}};
 const savedNavigator=globalThis.navigator;
 Object.defineProperty(globalThis,'navigator',{value:{serviceWorker},configurable:true});
 const create=new Function('useCallback','useEffect','useRef','useState','canReusePreparedRuntime','prepareProductRuntimeAssets','productRuntimeProgressLabel','verifyProductRuntimeAssets','requireVisionWebGPU',source+';return useProductRuntimeAssets;');
 const hook=create(
  useCallback,useEffect,useRef,useState,
  (ready,forceCheck)=>Boolean(ready)&&!forceCheck,
  prepareImpl??(async()=>({role:'ocr',ready:true})),
  value=>String(value?.stage??value??''),
  verifyImpl??(async()=>({role:'ocr',ready:true})),
  async()=>{}
 );
 return {
  render(){cursor=0;result=hook();while(effects.length)effects.shift()();return result;},
  get result(){return result;},
  fireControllerChange(nextController){serviceWorker.controller=nextController;listeners.get('controllerchange')?.();},
  cleanup(){if(savedNavigator===undefined)delete globalThis.navigator;else Object.defineProperty(globalThis,'navigator',{value:savedNavigator,configurable:true});}
 };
}

test('initial serviceWorker controllerclaim does not invalidate an in-flight acquire',async()=>{
 const prep=deferred();
 const probe=await hookHarness({initialController:null,prepareImpl:async(_role,opts)=>{opts.onProgress?.({stage:'downloading'});return prep.promise;}});
 try{
  const api=probe.render();
  let preparedResult;
  const pending=api.ensure('ocr',true,{onPrepared:r=>{preparedResult=r;}});
  await Promise.resolve();
  probe.fireControllerChange({state:'activated'});
  prep.resolve({role:'ocr',ready:true});
  await pending;
  const view=probe.render();
  assert.equal(view.ready.ocr,true);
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
  await pending;
  const view=probe.render();
  assert.equal(view.ready.ocr,undefined);
  assert.equal(prepared,false);
 }finally{probe.cleanup();}
});

test('verify does not steal generation from an active acquire for the same role',async()=>{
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
  const v=await api.verify('speech');
  assert.equal(v,undefined);
  assert.equal(verifyCalled,0);
  prep.resolve({role:'speech',ready:true});
  await pending;
  const view=probe.render();
  assert.equal(view.ready.speech,true);
  assert.equal(prepared,true);
 }finally{probe.cleanup();}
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
