import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const sourceUrl=new URL('../src/use-pending-correction-review.ts',import.meta.url);
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

async function hookHarness(validate){
 const source=stripTypeScriptTypes((await readFile(sourceUrl,'utf8')).replace(/^import .*;\s*$/gm,'').replace('export function usePendingCorrectionReview','function usePendingCorrectionReview'));
 const states=[],refs=[],effects=[];let cursor=0,result;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((value,i)=>Object.is(value,previous.deps[i])))return;effects.push(()=>{previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};});};
 const listeners=new Map();const window={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}};
 const create=new Function('useEffect','useRef','useState','validatePendingCorrection','window',source+';return usePendingCorrectionReview;');
 const hook=create(useEffect,useRef,useState,validate,window);
 return {render(props){cursor=0;result=hook(props);while(effects.length)effects.shift()();return result;},get result(){return result;},focus(){listeners.get('focus')?.();},listenerCount:()=>listeners.size};
}

test('pending correction projection validates, clears, and reports failed reads',async()=>{
 let stored={id:'valid'};const valid=value=>{if(value?.id!=='valid')throw Error('invalid');return value;};
 const probe=await hookHarness(valid),props={ready:false,suspended:false,busy:()=>false,read:async()=>stored},api=probe.render(props);
 api.adoptSaved(undefined);let view=probe.render(props);assert.equal(view.review,null);assert.equal(view.error,'');
 view.adoptSaved({id:'bad'});view=probe.render(props);assert.equal(view.review,null);assert.equal(view.error,'Saved review unavailable');
 assert.deepEqual(await view.refresh(),stored);view=probe.render(props);assert.deepEqual(view.review,stored);assert.equal(view.raw,stored);assert.equal(view.error,'');
 const failure=Error('quota');props.read=async()=>{throw failure;};view=probe.render(props);await assert.rejects(view.refresh(),failure);assert.equal(probe.render(props).error,'Could not read saved review');
});

test('focus refresh is suspended during review and ignores busy or stale reads',async()=>{
 let reads=0,busy=false;const active=deferred(),stale=deferred();
 const probe=await hookHarness(value=>value);
 const props={ready:true,suspended:true,busy:()=>busy,read:async()=>{reads++;return {id:`read-${reads}`};}};
 probe.render(props);assert.equal(reads,0);assert.equal(probe.listenerCount(),0);
 probe.render({...props,suspended:false});assert.equal(reads,1);assert.equal(probe.listenerCount(),1);
 busy=true;probe.focus();assert.equal(reads,1);busy=false;
 probe.render({...props,suspended:false,read:()=>{reads++;return active.promise;}});probe.focus();assert.equal(reads,2);
 active.resolve({id:'active'});await Promise.resolve();await Promise.resolve();assert.deepEqual(probe.render({...props,suspended:false}).review,{id:'active'});
 probe.render({...props,suspended:false,read:()=>{reads++;return stale.promise;}});probe.focus();assert.equal(reads,3);
 probe.render({...props,suspended:true});assert.equal(probe.listenerCount(),0);
 stale.resolve({id:'late'});await Promise.resolve();await Promise.resolve();assert.deepEqual(probe.render({...props,suspended:true}).review,{id:'active'});
});
