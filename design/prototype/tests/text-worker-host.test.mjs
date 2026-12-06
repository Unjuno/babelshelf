import test from 'node:test';import assert from 'node:assert/strict';
import {createTextWorkerHost} from '../src/text-worker-host.ts';
import {createIsolatedTextClient,DEFAULT_TEXT_MODEL_LOAD_TIMEOUT_MS,DEFAULT_TEXT_MODEL_COUNT_TIMEOUT_MS,DEFAULT_TEXT_MODEL_INIT_TIMEOUT_MS} from '../src/isolated-text-client.ts';
import {createLfm3TextClient} from '../src/lfm3-text-backend.ts';
import {PlannerOutputError} from '../src/planner-error.ts';
const message=(id,cmd,args={})=>({data:{id,cmd,args}});
test('worker initialization passes validated app-owned model declarations into its runtime factory',async()=>{let configuration;const out=[],host=createTextWorkerHost(async(_progress,value)=>{configuration=value;return {assets:{}};},m=>out.push(m));await host(message(1,'init',{customModels:[{id:'local-model'}]}));assert.deepEqual(configuration,{customModels:[{id:'local-model'}]});assert.equal(out.at(-1).type,'done');});
test('load timing survives the worker protocol and isolated client boundary',async()=>{const worker={postMessage(m){void host({data:m});},terminate(){}},client=createIsolatedTextClient(worker),metrics={verificationMs:12,runtimeLoadMs:340,totalLoadMs:352};const host=createTextWorkerHost(async()=>({assets:{local:{filesPresent:true}},load:async()=>metrics}),m=>worker.onmessage({data:m}));await client.init();assert.deepEqual(await client.load('local'),metrics);assert.equal(client.loaded,'local');client.abort();});
test('bounded generation progress crosses the worker boundary and renews only on valid counters',async()=>{
 const events=[],worker={postMessage(message){void host({data:message});},terminate(){}},client=createIsolatedTextClient(worker,{generationIdleTimeoutMs:1000}),host=createTextWorkerHost(async()=>({generate:async(_messages,_tokens,_format,_preview,onProgress)=>{onProgress({promptProcessedTokens:2,promptTotalTokens:4});onProgress({promptProcessedTokens:5,promptTotalTokens:4});throw Error('Stopped');}}),message=>worker.onmessage({data:message}));
 await assert.rejects(client.call('generate',{messages:[]},(type,value)=>events.push({type,value})),/Stopped/);
 assert.deepEqual(events,[{type:'generation-progress',value:{promptProcessedTokens:2,promptTotalTokens:4}}]);client.abort();
});
test('silent model load stops and retires only its worker after the inactivity deadline',async()=>{
 let terminated=0;const sent=[],worker={postMessage(message){sent.push(message);},terminate(){terminated++;}},client=createIsolatedTextClient(worker,{loadTimeoutMs:5000,loadIdleTimeoutMs:1000});
 const pending=client.load('local');await assert.rejects(pending,error=>error.code==='text_model_load_stalled'&&/No model-load progress/.test(error.message));
 assert.equal(client.loaded,null);assert.equal(client.failed,true);assert.equal(terminated,1);worker.onmessage({data:{id:sent[0].id,type:'done',value:{}}});assert.equal(client.loaded,null);
});
test('a stalled pre-generation token count gets a clear timeout and retires its worker',async()=>{
 let terminated=0;const sent=[],worker={postMessage(message){sent.push(message);},terminate(){terminated++;}},client=createIsolatedTextClient(worker,{countTimeoutMs:1000});
 assert.equal(DEFAULT_TEXT_MODEL_COUNT_TIMEOUT_MS,60_000);
 const pending=client.call('count',{messages:[{role:'user',content:'Question'}]});
 await assert.rejects(pending,error=>error.code==='text_model_count_timeout'&&/1 second.*reload the model/.test(error.message));
 assert.equal(client.failed,true);assert.equal(client.loaded,null);assert.equal(terminated,1);
 worker.onmessage({data:{id:sent[0].id,type:'done',value:{prompt_tokens:1}}});
 await assert.rejects(client.call('count'),/timed out/);assert.equal(terminated,1);
});
test('model-load progress renews the inactivity deadline while the hard deadline remains bounded',async()=>{
 const sent=[],events=[],worker={postMessage(message){sent.push(message);setTimeout(()=>worker.onmessage({data:{id:message.id,type:'progress',value:'Loading model · GPU layers 1/4'}}),500);setTimeout(()=>worker.onmessage({data:{id:message.id,type:'done',value:{loaded:true}}}),1300);},terminate(){}},client=createIsolatedTextClient(worker,{loadTimeoutMs:5000,loadIdleTimeoutMs:1000});
 assert.deepEqual(await client.load('local',(type,value)=>events.push({type,value})),{loaded:true});assert.equal(client.loaded,'local');assert.deepEqual(events,[{type:'progress',value:'Loading model · GPU layers 1/4'}]);client.abort();
});
test('text load timeout settings reject invalid or unbounded values',()=>{
 const worker={postMessage(){},terminate(){}};assert.throws(()=>createIsolatedTextClient(worker,{loadTimeoutMs:999}),/Invalid text model load timeout/);assert.throws(()=>createIsolatedTextClient(worker,{loadIdleTimeoutMs:1800001}),/Invalid text model load timeout/);assert.throws(()=>createIsolatedTextClient(worker,{loadTimeoutMs:1000,loadIdleTimeoutMs:2000}),/Invalid text model load timeout/);assert.throws(()=>createIsolatedTextClient(worker,{countTimeoutMs:10*60*1000+1}),/Invalid text token-count timeout/);
});
test('silent runtime initialization is bounded and retires the stalled worker',async()=>{
 assert.equal(DEFAULT_TEXT_MODEL_INIT_TIMEOUT_MS,5*60_000);
 let terminated=0;const worker={postMessage(){},terminate(){terminated++;}},client=createIsolatedTextClient(worker,{initTimeoutMs:1000});
 await assert.rejects(client.init(),error=>error.code==='text_runtime_init_timeout'&&/initialization timed out after 1 second/.test(error.message));
 assert.equal(terminated,1);assert.equal(client.failed,true);
});
test('default model load has a 10-minute hard ceiling while explicit runtimes may choose a bounded override',()=>{
 assert.equal(DEFAULT_TEXT_MODEL_LOAD_TIMEOUT_MS,10*60*1000);
 assert.doesNotThrow(()=>createIsolatedTextClient({postMessage(){},terminate(){}},{loadTimeoutMs:20*60*1000,loadIdleTimeoutMs:5*60*1000}));
});
test('LFM3 load silence is allowed up to the hard timeout because its pinned runtime has no load heartbeat',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});let terminated=0,result;const sent=[];
 const worker={postMessage(message){sent.push(message);},terminate(){terminated++;}},client=createLfm3TextClient(worker);
 const pending=client.load('lfm3-test').then(value=>result=value,error=>result=error);
 try{
  t.mock.timers.tick(6*60*1000);await Promise.resolve();await Promise.resolve();
  assert.equal(result,undefined);assert.equal(terminated,0);
  worker.onmessage({data:{id:sent[0].id,type:'done',value:{loaded:true}}});await pending;
  assert.deepEqual(result,{loaded:true});assert.equal(client.loaded,'lfm3-test');
 }finally{
  const disposal=client.abort();worker.onmessage({data:{id:0,type:'disposed'}});await disposal;
 }
});
test('prepared worker protocol refuses acquisition before runtime creation and serializes actual commands',async()=>{const out=[];let starts=0,release;const runtime={assets:{local:{filesPresent:true}},count:()=>new Promise(r=>release=r),generate:async()=>({text:'controlled'}),load:async()=>{},unload:async()=>{}};const host=createTextWorkerHost(async()=>{starts++;return runtime;},m=>out.push(m));await host(message(1,'prepare'));assert.equal(starts,0);assert.match(out.pop().value,/Unknown/);await host(message(2,'status'));assert.equal(out.pop().value.local.filesPresent,true);const pending=host(message(3,'count',{messages:[]}));await Promise.resolve();await Promise.resolve();await host(message(4,'load',{model:'local'}));assert.match(out.pop().value,/busy/);release({prompt_tokens:12});await pending;assert.equal(out.pop().value.prompt_tokens,12);assert.equal(starts,1);});
test('worker diagnostics stay bounded and survive the generic isolated client',async()=>{const worker={postMessage(m){void host({data:m});},terminate(){}},client=createIsolatedTextClient(worker);const host=createTextWorkerHost(async()=>({generate:async()=>{throw new PlannerOutputError('Invalid model JSON','x'.repeat(9000),'structured:incomplete');}}),m=>worker.onmessage({data:m}));await assert.rejects(client.call('generate',{messages:[]}),e=>e.diagnostic.raw.length<=8192&&e.diagnostic.reason==='structured:incomplete');client.abort();await assert.rejects(client.call('status'),/Stopped/);});

test('isolated client preserves bounded transfer-byte evidence on failed preparation',async()=>{const worker={postMessage(m){worker.onmessage({data:{id:m.id,type:'error',value:'Model download failed',downloadedBytes:19}});},terminate(){}},client=createIsolatedTextClient(worker);await assert.rejects(client.call('prepare',{model:'model'}),error=>error.message==='Model download failed'&&error.downloadedBytes===19);client.abort();});

test('startup failure is retained as failure and only a new explicit request retries initialization',async()=>{let starts=0;const out=[],host=createTextWorkerHost(async progress=>{starts++;if(starts===1)throw Error('Local assets unavailable');progress('Checking local files');return {assets:{local:{filesPresent:true}}};},m=>out.push(m));await host(message(1,'status'));assert.match(out.pop().value,/unavailable/);assert.equal(starts,1);await host(message(2,'status'));assert.equal(starts,2);assert.equal(out[0].type,'progress');assert.equal(out.at(-1).type,'done');});

test('Stop rejects immediately but disposes nested workers before outer termination',async()=>{const sent=[],worker={postMessage(m){sent.push(m);},terminate(){sent.push('terminated');}},client=createIsolatedTextClient(worker,{disposeHandshake:true});const pending=client.call('generate',{messages:[]});client.abort();await assert.rejects(pending,/Stopped/);assert.equal(sent.at(-1).cmd,'dispose');client.worker.terminate();assert.equal(sent.includes('terminated'),false);worker.onmessage({data:{id:0,type:'disposed'}});assert.equal(sent.at(-1),'terminated');});
test('isolated client exposes completion only after disposal acknowledgement and termination',async()=>{
 const sent=[],worker={postMessage(m){sent.push(m);},terminate(){sent.push('terminated');}},client=createIsolatedTextClient(worker,{disposeHandshake:true});
 let done=false;const disposal=client.abort();assert.ok(disposal instanceof Promise);disposal.then(()=>done=true);
 await Promise.resolve();assert.equal(done,false);assert.equal(sent.at(-1).cmd,'dispose');
 worker.onmessage({data:{id:0,type:'disposed'}});await disposal;assert.equal(done,true);assert.equal(sent.at(-1),'terminated');
});
test('failed child cleanup cannot report a confirmed disposal',async()=>{
 const worker={postMessage(){},terminate(){}},client=createIsolatedTextClient(worker,{disposeHandshake:true});
 const disposal=client.abort();worker.onmessage({data:{id:0,type:'disposed',cleanupFailed:true}});
 await assert.rejects(disposal,/cleanup not confirmed/i);
});
test('worker disposal reaches child cleanup while inference is pending',async()=>{const out=[];let release,stops=0,children=0;const host=createTextWorkerHost(async()=>({generate:()=>new Promise(r=>release=r),stop(){stops++;}}),m=>out.push(m),()=>children++);const pending=host(message(1,'generate',{messages:[]}));await new Promise(r=>setImmediate(r));await host(message(0,'dispose'));assert.equal(stops,1);assert.equal(children,1);assert.equal(out.at(-1).type,'disposed');release({text:'late'});await pending;assert.equal(out.at(-1).type,'error');assert.equal(out.at(-1).value,'Stopped');});

test('a failing model stop still disposes children and acknowledges disposal',async()=>{
 const out=[];let release,children=0;const host=createTextWorkerHost(async()=>({generate:()=>new Promise(r=>release=r),stop(){throw Error('Stop failed');}}),m=>out.push(m),()=>children++);
 const pending=host(message(1,'generate',{messages:[]}));await new Promise(r=>setImmediate(r));
 await host(message(0,'dispose'));assert.equal(children,1);assert.equal(out.at(-1).type,'disposed');release({text:'late'});await pending;assert.equal(out.at(-1).value,'Stopped');
});

test('stop during runtime initialization cannot start an obsolete model load',async()=>{
 const out=[];let release,started,loads=0,disposals=0;
 const initialized=new Promise(resolve=>{started=resolve;});
 const host=createTextWorkerHost(async()=>{started();return await new Promise(resolve=>{release=resolve;});},m=>out.push(m),()=>disposals++);
 const pending=host(message(1,'load',{model:'old'}));await initialized;
 await host(message(0,'dispose'));assert.equal(disposals,1);assert.equal(out.at(-1).type,'disposed');
 release({load:async()=>{loads++;return {};},stop(){}});await pending;
 assert.equal(loads,0);assert.deepEqual(out.at(-1),{id:1,type:'error',value:'Stopped'});
 await host(message(2,'load',{model:'new'}));assert.deepEqual(out.at(-1),{id:2,type:'error',value:'Stopped'});
});

import {ownChildWorkers} from '../src/owned-workers.ts';
test('dedicated scope owns every engine child and refuses creation after disposal',()=>{let ended=0;const scope={Worker:class {terminate(){ended++;}}},owned=ownChildWorkers(scope);const first=new scope.Worker('one');new scope.Worker('two');assert.equal(owned.size,2);first.terminate();assert.equal(owned.size,1);owned.dispose();assert.equal(owned.size,0);assert.equal(ended,2);assert.throws(()=>new scope.Worker('late'),/Stopped/);});

test('child cleanup continues when one worker termination fails',()=>{
 const ended=[],scope={Worker:class {constructor(url){this.url=url;}terminate(){ended.push(this.url);if(this.url==='one')throw Error('Termination failed');}}},owned=ownChildWorkers(scope);
 new scope.Worker('one');new scope.Worker('two');assert.throws(()=>owned.dispose(),/Termination failed/);
 assert.deepEqual(ended,['one','two']);assert.equal(owned.size,0);assert.throws(()=>new scope.Worker('late'),/Stopped/);
});

test('partial answer reaches the client before completion and late stopped events are ignored',async()=>{
 let publish,finish;const events=[],worker={postMessage(m){void host({data:m});},terminate(){}};
 const client=createIsolatedTextClient(worker),host=createTextWorkerHost(async()=>({generate:async(_messages,_tokens,_format,onPreview)=>{publish=onPreview;await new Promise(r=>finish=r);return {text:'final'};},stop(){}}),m=>worker.onmessage({data:m}));
 const pending=client.call('generate',{messages:[]},(type,text)=>events.push({type,text}));await new Promise(r=>setImmediate(r));
 publish('日本');assert.deepEqual(events,[{type:'answer-preview',text:'日本'}]);
 client.abort();await assert.rejects(pending,/Stopped/);publish('late');finish();await new Promise(r=>setImmediate(r));assert.equal(events.length,1);
});


test('unreadable worker messages fail pending work, retire residency and ignore late output',async()=>{
 for(const disposeHandshake of [false,true]){
  let terminations=0;const sent=[],worker={postMessage(m){sent.push(m);},terminate(){terminations++;}},client=createIsolatedTextClient(worker,{disposeHandshake});
  const loading=client.load('local');worker.onmessage({data:{id:sent.at(-1).id,type:'done',value:true}});await loading;
  let previews=0;const pending=client.call('generate',{},()=>previews++),id=sent.at(-1).id;
  const rejected=assert.rejects(pending,/Text worker stopped/);
  worker.onmessageerror();await rejected;
  assert.equal(client.loaded,null);assert.equal(client.failed,true);assert.equal(terminations,1);
  worker.onmessage({data:{id,type:'preview',value:'late'}});worker.onmessage({data:{id,type:'done',value:'late'}});
  assert.equal(previews,0);await assert.rejects(client.call('generate'),/Text worker stopped/);
  if(disposeHandshake)await assert.rejects(client.abort(),/cleanup not confirmed/i);else await client.abort();
  assert.equal(terminations,1);
 }
});
