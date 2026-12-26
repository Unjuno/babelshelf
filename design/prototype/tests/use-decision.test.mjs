import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const sourceUrl=new URL('../src/useDecision.ts',import.meta.url);
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};

async function hookHarness(status=async()=>({prepared:true,loaded:false,bytes:12})){
 const raw=await readFile(sourceUrl,'utf8');
 const source=stripTypeScriptTypes(raw.replace(/^import .*;\s*$/gm,'').replace('import.meta.url',"'http://localhost/'").replace('export function useDecision','function useDecision'));
 const states=[],refs=[],cleanups=[];let cursor=0,result;
 const useState=initial=>{const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];};
 const useRef=initial=>{const index=cursor++;if(!(index in refs))refs[index]={current:initial};return refs[index];};
 const useEffect=(effect,deps)=>{const index=cursor++,previous=refs[index];if(previous&&deps.every((value,i)=>Object.is(value,previous.deps[i])))return;previous?.cleanup?.();const cleanup=effect();refs[index]={deps,cleanup};if(cleanup)cleanups.push(cleanup);};
 const methods=[];
 let workerCount=0,activeLeases=0,waiter=null;
 const inferenceLeaseManager={
  async acquire(){
   if(activeLeases>0){
    const d=deferred();waiter=d;await d.promise;
   }
   activeLeases++;
   let released=false;
   return {async release(){if(!released){released=true;activeLeases--;}}};
  }
 };
 class DecisionClient{
  working=false;loaded=false;active=false;
  constructor(){workerCount++;}
  async call(method){
   methods.push(method);
   if(method==='status'){this.working=true;try{return await status();}finally{this.working=false;}}
   if(method==='load'){this.active=true;this.loaded=true;return {prepared:true,loaded:true,device:'cpu'};}
   if(method==='classify')return {label:'yes'};
   return {loaded:false};
  }
  dispose(){this.active=false;this.loaded=false;}
  stop(){}
 }
 const create=new Function(
  'useEffect','useRef','useState','Worker','DecisionClient','inferenceLeaseManager',
  'decisionManifest','decisionModelDescriptor','pinDecisionIdentity',
  source+';return useDecision;'
 );
 const hook=create(
  useEffect,useRef,useState,function(){},DecisionClient,inferenceLeaseManager,
  {id:'d1',conversion:{revision:'r1'},inputLimit:512},
  ()=>({id:'d1',revision:'r1',inputLimit:512}),
  v=>v
 );
 return {
  methods,
  render(model='d1',custom=[],runtimeReady=true){cursor=0;result=hook(model,custom,runtimeReady);return result;},
  unmount(){while(cleanups.length)cleanups.pop()();},
  holdLease(){activeLeases++;},
  grantWaiter(){activeLeases--;waiter?.resolve();waiter=null;},
  get workerCount(){return workerCount;},
  get activeLeases(){return activeLeases;}
 };
}

test('useDecision load aborts and releases lease without calling worker when selection changes while awaiting lease',async()=>{
 const probe=await hookHarness();
 probe.holdLease();
 const api=probe.render('d1');
 const workersBefore=probe.workerCount;
 const pending=api.load();
 await Promise.resolve();
 probe.render('other');
 probe.grantWaiter();
 await assert.rejects(pending,/Decision selection changed/);
 assert.equal(probe.workerCount,workersBefore,'stale load must not instantiate a new worker');
 assert.equal(probe.activeLeases,0,'acquired lease must be released');
});

test('useDecision classify aborts and releases temporary lease when unmounted while awaiting lease',async()=>{
 const probe=await hookHarness();
 probe.holdLease();
 const api=probe.render('d1');
 const pending=api.classify('state',{id:'q',prompt:'p',options:['yes','no']});
 await Promise.resolve();
 probe.unmount();
 probe.grantWaiter();
 await assert.rejects(pending,/Decision selection changed/);
 assert.equal(probe.activeLeases,0,'temporary lease must be released on unmount');
});

test('a deferred Decision worker is not started until the app runtime is available',async()=>{
 const probe=await hookHarness(),custom=[{id:'imported',revision:'r2'}];
 assert.equal(probe.render('imported',custom,false).ready,false);
 await Promise.resolve();
 assert.deepEqual(probe.methods,[]);
 probe.render('imported',custom,true);
 await new Promise(resolve=>setImmediate(resolve));
 const api=probe.render('imported',custom,true);
 assert.deepEqual(probe.methods,['status']);
 assert.equal(api.ready,true);
 await api.load();
 assert.equal(probe.activeLeases,1);
 // A service-worker recheck must not dispose a resident model or claim files are gone.
 assert.equal(probe.render('imported',custom,false).loaded,true);
 assert.equal(probe.activeLeases,1);
 assert.equal(probe.render('imported',custom,true).loaded,true);
 assert.deepEqual(probe.methods,['status','load']);
 probe.unmount();
 assert.equal(probe.activeLeases,0);
});

test('a local status check racing setup is reused and fenced to its selection',async()=>{
 const verified=deferred(),probe=await hookHarness(()=>verified.promise);
 const current=probe.render();
 const pending=current.prepare(false);
 assert.deepEqual(probe.methods,['status']);
 verified.resolve({prepared:true,loaded:false,bytes:321});
 assert.deepEqual(await pending,{prepared:true,bytes:321});
 assert.equal(probe.render().ready,true);
 assert.deepEqual(probe.methods,['status']);
 assert.equal(probe.render('other',[{id:'other',revision:'x'}],false).ready,false);
 probe.unmount();
 const stale=deferred(),replaced=await hookHarness(()=>stale.promise);
 const preparation=replaced.render().prepare(false);
 replaced.render('other');
 stale.resolve({prepared:true,loaded:false,bytes:321});
 await assert.rejects(preparation,/selection changed/);
 assert.equal(replaced.render('other').ready,false);
 replaced.unmount();
});
