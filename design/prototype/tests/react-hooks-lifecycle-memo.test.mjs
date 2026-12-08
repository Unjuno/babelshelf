import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

test('usePendingCorrectionReview ignores out-of-order focus reads and reads settling after busy turns true',async()=>{
 const source=stripTypeScriptTypes((await readFile(new URL('../src/use-pending-correction-review.ts',import.meta.url),'utf8')).replace(/^import .*;\s*$/gm,'').replace('export function usePendingCorrectionReview','function usePendingCorrectionReview'));
 const states=[],refs=[],effects=[];let cursor=0,result;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((value,i)=>Object.is(value,previous.deps[i])))return;effects.push(()=>{previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};});};
 const listeners=new Map();const window={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}};
 const hook=new Function('useEffect','useRef','useState','validatePendingCorrection','window',source+';return usePendingCorrectionReview;')(useEffect,useRef,useState,v=>v,window);
 const render=props=>{cursor=0;result=hook(props);while(effects.length)effects.shift()();return result;};

 let busy=false;const r1=deferred(),r2=deferred(),r3=deferred();
 const queue=[r1.promise,r2.promise,r3.promise];
 const props={ready:true,suspended:false,busy:()=>busy,read:()=>queue.shift()};
 render(props); // triggers r1
 listeners.get('focus')?.(); // triggers r2
 r2.resolve({id:'newer'});await Promise.resolve();await Promise.resolve();
 assert.deepEqual(render(props).review,{id:'newer'});
 r1.resolve({id:'older'});await Promise.resolve();await Promise.resolve();
 assert.deepEqual(render(props).review,{id:'newer'});

 // Start r3 while idle, then mark busy before r3 settles
 listeners.get('focus')?.();
 busy=true;
 r3.resolve({id:'stale-during-busy'});await Promise.resolve();await Promise.resolve();
 assert.deepEqual(render(props).review,{id:'newer'});
});

test('useSpeech.prepare fences stale completion after model switch and restores ready on Stopped',async()=>{
 const source=stripTypeScriptTypes((await readFile(new URL('../src/useSpeech.ts',import.meta.url),'utf8')).replace(/^import .*;\s*$/gm,'').replace('export function useSpeech','function useSpeech').replace(/import\.meta\.url/g,"'https://local.invalid/'"));
 const states=[],refs=[],effects=[];let cursor=0;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((value,i)=>Object.is(value,previous.deps[i])))return;effects.push(()=>{previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};});};
 let pendingPrepare=null,statusValue=true;
 class FakeSpeechClient{
  statusWhenIdle(){return Promise.resolve(statusValue);}
  call(cmd){if(cmd==='prepare'){pendingPrepare=deferred();return pendingPrepare.promise;}return Promise.resolve('');}
  callAfterStatus(cmd){return this.call(cmd);}
  stop(){}
 }
 const hook=new Function('useEffect','useRef','useState','SpeechClient','inferenceLeaseManager','Worker','URL',source+';return useSpeech;')(useEffect,useRef,useState,FakeSpeechClient,{acquire:async()=>({protected:false,release:async()=>{}})},function(){},URL);
 const render=(model)=>{cursor=0;const out=hook(model,[]);while(effects.length)effects.shift()();return out;};

 // Wait for initial status -> ready === true
 render('whisper-tiny');await Promise.resolve();await Promise.resolve();
 let api=render('whisper-tiny');
 assert.equal(api.ready,true);

 // Stop during prepare restores prior ready === true
 const p1=api.prepare(true);
 pendingPrepare.reject(Error('Stopped'));
 await assert.rejects(p1,/Stopped/);
 assert.equal(render('whisper-tiny').ready,true);

 // Switch model while prepare is in flight -> stale resolve must not mark new model ready
 statusValue=false;
 api=render('whisper-tiny');
 const p2=api.prepare(true);
 const oldPrepare=pendingPrepare;
 render('whisper-base');await Promise.resolve();await Promise.resolve();
 oldPrepare.resolve();await p2;
 assert.equal(render('whisper-base').ready,false);
});
