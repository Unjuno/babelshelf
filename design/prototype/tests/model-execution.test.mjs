import {DecisionClient} from '../src/decision-control.ts';
import test from 'node:test';import assert from 'node:assert/strict';
import {createModelExecutionManager} from '../src/model-execution.ts';
import {ModelPreparationRequired} from '../src/execution-result.ts';
function setup(){const events=[];let loaded='';let decisionLoaded=true;const text={get loaded(){return loaded;},busy:false,assets:{t:{filesPresent:true}},manifest:{models:[{id:'t',engine:'wllama-lfm2'}]},pin(){events.push('pin');return text;},async load(id){events.push('load:'+id);loaded=id;},async unload(){events.push('unload:text');loaded='';}};const decision={ready:true,enabled:true,get loaded(){return decisionLoaded;},set loaded(value){decisionLoaded=value;},busy:false,async load(){events.push('load:decision');decisionLoaded=true;return {loaded:true};},async unload(){events.push('unload:decision');decisionLoaded=false;}};const manager=createModelExecutionManager({text,decision,ensureRuntime:async(role,network)=>{events.push({role,network});}});return {manager,text,decision,events};}
test('automatic Text acquisition verifies local runtime and never acquires network assets',async()=>{const f=setup();assert.equal(await f.manager.text('t',()=>{}),f.text);assert.equal(f.events.filter(e=>e==='load:t').length,1);assert.deepEqual(f.events.find(e=>typeof e==='object'),{role:'text-wllama',network:false});});
test('missing files return a typed preparation requirement before evicting another resident',async()=>{const f=setup();f.text.assets.t.filesPresent=false;await assert.rejects(f.manager.text('t',()=>{}),e=>e instanceof ModelPreparationRequired&&e.reason==='model-files');assert.deepEqual(f.events,[]);});
test('automatic Text acquisition refreshes a stale local asset snapshot without network access',async()=>{
 const f=setup();let refreshed=0;f.text.assets.t.filesPresent=false;f.text.refreshStatus=async()=>{refreshed++;f.text.assets.t.filesPresent=true;};
 await f.manager.text('t',()=>{});
 assert.equal(refreshed,1);assert.equal(f.text.loaded,'t');assert.equal(f.events.filter(e=>e==='load:t').length,1);assert.deepEqual(f.events.find(e=>typeof e==='object'),{role:'text-wllama',network:false});
});
test('resident Text is reused and only explicit Load can request runtime acquisition',async()=>{const f=setup();await f.manager.loadText('t',()=>{},{allowNetwork:true});assert.deepEqual(f.events.find(e=>typeof e==='object'),{role:'text-wllama',network:true});f.events.length=0;await f.manager.text('t',()=>{});assert.equal(f.events.includes('load:t'),false);assert.equal(f.events.filter(e=>typeof e==='object').length,0);});
test('resident Text lost while releasing Decision is rechecked locally before reloading',async()=>{
 const f=setup();await f.text.load('t');f.events.length=0;
 f.decision.unload=async()=>{f.events.push('unload:decision');f.decision.loaded=false;await f.text.unload();};
 await f.manager.text('t',()=>{});
 assert.deepEqual(f.events,['unload:decision','unload:text',{role:'text-wllama',network:false},'load:t','pin']);
});
test('busy competing inference is preserved; cancellation after release prevents Load',async()=>{const f=setup();f.decision.busy=true;await assert.rejects(f.manager.text('t',()=>{}),/busy/);assert.deepEqual(f.events,[{role:'text-wllama',network:false}]);f.decision.busy=false;let stopped=false;f.decision.unload=async()=>{stopped=true;};await assert.rejects(f.manager.text('t',()=>{if(stopped)throw Error('Stopped');}),/Stopped/);assert.equal(f.events.includes('load:t'),false);});
test('Decision runtime is checked before releasing the resident Text model',async()=>{const f=setup();f.decision.loaded=false;await f.text.load('t');f.events.length=0;assert.equal(await f.manager.decision(()=>{}),f.decision);assert.deepEqual(f.events,[{role:'decision',network:false},'unload:text','load:decision']);});
test('switching between selected Decision and Text roles evicts the idle model and a later switch must load it again',async()=>{
 const f=setup();f.decision.loaded=false;
 await f.manager.decision(()=>{});
 assert.equal(f.decision.loaded,true);
 f.events.length=0;
 await f.manager.text('t',()=>{});
 assert.equal(f.decision.loaded,false);assert.equal(f.text.loaded,'t');
 assert.deepEqual(f.events,[{role:'text-wllama',network:false},'unload:decision','load:t','pin']);
 f.events.length=0;
 await f.manager.decision(()=>{});
 assert.equal(f.text.loaded,'');assert.equal(f.decision.loaded,true);
 assert.deepEqual(f.events,[{role:'decision',network:false},'unload:text','load:decision']);
});
test('failed Text runtime verification preserves the resident Decision model and never retries through network',async()=>{const f=setup();f.decision.loaded=true;let calls=0;const manager=createModelExecutionManager({text:f.text,decision:f.decision,ensureRuntime:async(_role,network)=>{assert.equal(network,false);calls++;throw Error('Missing runtime');}});await assert.rejects(manager.text('t',()=>{}),/Missing runtime/);assert.equal(calls,1);assert.equal(f.events.includes('load:t'),false);assert.equal(f.events.includes('unload:decision'),false);assert.equal(f.decision.loaded,true);});
test('failed Decision runtime verification preserves the resident Text model',async()=>{const f=setup();f.decision.loaded=false;await f.text.load('t');f.events.length=0;const manager=createModelExecutionManager({text:f.text,decision:f.decision,ensureRuntime:async(role,network)=>{assert.equal(role,'decision');assert.equal(network,false);throw Error('Missing runtime');}});await assert.rejects(manager.decision(()=>{}),/Missing runtime/);assert.deepEqual(f.events,[]);assert.equal(f.text.loaded,'t');});

test('a resolved Load without an actual resident cannot claim successful Text or Decision loading',async()=>{
 const f=setup();f.text.load=async()=>{};await assert.rejects(f.manager.loadText('t',()=>{}),/did not load/);
 f.decision.loaded=false;f.decision.load=async()=>({loaded:false});await assert.rejects(f.manager.decision(()=>{}),/did not load/);
});


test('automatic model acquisition retains bounded load evidence for the activity receipt',async()=>{
 const f=setup(),load=f.text.load;let receipt;
 f.text.load=async id=>{await load(id);return {executionBackend:'webgpu',runtimeLoadMs:23,totalLoadMs:31,verificationMs:-1,importMs:Infinity,privateAdapter:'not retained'};};
 await f.manager.text('t',()=>{},async work=>{receipt=await work();return receipt;});
 assert.deepEqual(receipt,{loaded:'t',metrics:{runtimeLoadMs:23,totalLoadMs:31,executionBackend:'webgpu'}});
 let reloads=0;await f.manager.text('t',()=>{},async work=>{reloads++;return work();});assert.equal(reloads,0);
});

test('Decision rejects a successful load receipt when no model is actually resident',async()=>{
 const f=setup();f.decision.loaded=false;
 f.decision.load=async()=>({loaded:true});
 await assert.rejects(f.manager.decision(()=>{}),/Decision model did not load/);
 assert.equal(f.decision.loaded,false);
});

test('live Decision client retirement reaches Text acquisition without a redundant unload or stale reuse',async()=>{
 const f=setup(),commands=[];let finishClassification;
 const client=new DecisionClient(()=>({terminate(){commands.push('terminate');},postMessage(message){commands.push(message.type);const reply=()=>this.onmessage({data:{id:message.id,value:message.type==='load'?{loaded:true}:{answer:'observed'}}});if(message.type==='classify')finishClassification=reply;else queueMicrotask(reply);}}),()=>{});
 const decision={enabled:true,ready:true,get loaded(){return client.loaded;},get busy(){return client.working;},load:()=>client.call('load'),unload:()=>client.call('unload')};
 const manager=createModelExecutionManager({text:f.text,decision,ensureRuntime:async()=>{}});
 await manager.decision(()=>{});assert.equal(decision.loaded,true);
 const classify=client.call('classify');assert.equal(decision.busy,true);
 await assert.rejects(manager.text('t',()=>{}),/busy/);
 finishClassification();await classify;assert.equal(decision.loaded,false);assert.equal(decision.busy,false);
 await manager.text('t',()=>{});assert.equal(f.text.loaded,'t');assert.deepEqual(commands,['load','classify','terminate']);
 await manager.decision(()=>{});assert.equal(f.text.loaded,'');assert.equal(decision.loaded,true);
 assert.deepEqual(commands,['load','classify','terminate','load']);client.dispose();
});

test('a successful switch reports only a confirmed release, even when loading the next model fails',async()=>{
 const f=setup(),switches=[];
 const record=async(work,prior)=>{switches.push(prior);return work();};
 await f.manager.text('t',()=>{},record);
 await f.manager.text('t',()=>{},record);
 await f.manager.decision(()=>{},record);
 f.text.load=async()=>{throw Error('Text load failed');};
 await assert.rejects(f.manager.text('t',()=>{},record),/Text load failed/);
 assert.equal(switches.length,3,'warm Text does not create a load or a switch');
 for(const previous of switches){
  assert.deepEqual(Object.keys(previous),['priorModelUnloadMs']);
  assert.ok(Number.isFinite(previous.priorModelUnloadMs)&&previous.priorModelUnloadMs>=0);
 }
 assert.equal(f.decision.loaded,false);
 f.text.load=async()=>{throw Error('Still unavailable');};
 await assert.rejects(f.manager.text('t',()=>{},record),/Still unavailable/);
 assert.equal(switches[3],undefined,'do not invent a release before a cold attempt');
});

test('a resolved unload with a still-loaded owner cannot start a second model or a reader',async()=>{
 const f=setup(),check=()=>{};
 f.decision.unload=async()=>({loaded:true});
 await assert.rejects(f.manager.text('t',check),/unload not confirmed/i);
 assert.equal(f.text.loaded,'');
 await assert.rejects(f.manager.releaseForReader(check),/unload not confirmed/i);
 assert.ok(!f.events.includes('load:t'));
 f.decision.loaded=false;
 await f.text.load('t');
 f.text.unload=async()=>{};
 await assert.rejects(f.manager.decision(check),/unload not confirmed/i);
 assert.ok(!f.events.includes('load:decision'));
});
