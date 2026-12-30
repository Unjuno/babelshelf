import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {webcrypto,createHash} from 'node:crypto';
import {productWorker} from '../scripts/product-worker.mjs';
import {MODEL_RANGE_BYTES,modelRanges,pinnedResumeOffset} from '../design/prototype/src/model-transfer.ts';
const origin='http://localhost:4180',current='2222222222222222',previous='1111111111111111';

test('cached dedicated and shared workers keep isolation across current, shared and historical assets without fetching',async()=>{
 const path='/assets/tool-RUNTIM12.js',body='self.onmessage=()=>self.postMessage(42)';
 for(const source of ['current','shared','historical']){
  const h=await harness(body,{files:[pinned('.'+path,body)]});
  if(source==='shared')await install(h);
  else await h.put('babelshelf-product-'+(source==='current'?current:previous),path,body);
  h.network.length=0;
  for(const destination of ['worker','sharedworker']){
   let result;
   h.handlers.fetch({request:{url:origin+path,method:'GET',mode:'same-origin',destination},respondWith:promise=>{result=promise;}});
   const response=await result;
   assert.equal(response.status,200,source+' '+destination);
   assert.equal(response.headers.get('Cross-Origin-Embedder-Policy'),'require-corp',source+' '+destination);
   assert.equal(await response.text(),body);
  }
  assert.deepEqual(h.network,[]);
 }
});
function connectionDatabase(online=true){
 let enabled=online;
 return {set(value){enabled=value;},open(){const request={};queueMicrotask(()=>{const tx={objectStore(){return {get(){const result={};queueMicrotask(()=>{result.result={id:'settings-connection',state:'active',ui:{managed:true},revisions:[{path:'Settings/connection.md',body:'# Connection\n\n```json\n'+JSON.stringify({downloads:enabled,diagnosticLogs:false})+'\n```\n'}]};result.onsuccess();tx.oncomplete();});return result;}};}};request.result={objectStoreNames:{contains:()=>true},transaction:()=>tx,close(){}};request.onsuccess();});return request;}};
}
function storage(){const entries=new Map();return {entries,keys:async()=>[...entries.keys()],delete:async name=>entries.delete(name),open:async name=>{if(!entries.has(name))entries.set(name,new Map());const data=entries.get(name);return {match:async url=>data.get(typeof url==='string'?url:url.url)?.clone(),put:async(url,r)=>data.set(typeof url==='string'?url:url.url,r.clone()),delete:async url=>data.delete(typeof url==='string'?url:url.url)};}};}
async function harness(responseBytes='NEW',options={}){const caches=options.caches??storage(),handlers={},network=[],installMessages=[],lifecycle={skipWaiting:0};const self={registration:{scope:options.scope??origin+'/',active:options.activeBuild?{postMessage:(_message,ports)=>ports[0].postMessage({build:options.activeBuild})}:null},location:{origin,href:origin+'/sw.js'},clients:{claim:async()=>{},matchAll:async()=>Array.from({length:options.clientCount??1},()=>({url:origin+'/',postMessage:message=>installMessages.push(message)}))},skipWaiting:async()=>{lifecycle.skipWaiting++;},addEventListener:(type,fn)=>handlers[type]=fn};const bytes='NEW',files=options.files??[{path:'./assets/main-NEWabc12.js',bytes:3,sha256:createHash('sha256').update(bytes).digest('hex')}];vm.runInNewContext(productWorker({feedbackEndpoint:options.feedbackEndpoint,build:options.build??current,files,remote:['https://assets.example/model']}),{self,caches,URL,Response,Headers,Blob,setTimeout,clearTimeout,AbortController,ReadableStream,indexedDB:options.connection??connectionDatabase(),...(options.now?{Date:{now:options.now}}:{}),crypto:options.crypto??webcrypto,MessageChannel,fetch:async (url,init)=>{network.push(typeof url==='string'?url:url.url);return options.fetcher?options.fetcher(url,init):new Response(typeof responseBytes==='function'?responseBytes(url):responseBytes);}});return {self,caches,network,handlers,installMessages,lifecycle,async put(name,path,body){await (await caches.open(name)).put(origin+path,new Response(body));},async request(path,mode='cors',method='GET',clientId='',range=''){let result;handlers.fetch({clientId,request:{url:path.startsWith('https://')?path:origin+path,mode,method,credentials:'omit',headers:new Headers(range?{Range:range}:{})},respondWith:p=>result=p});return await result;}};}
test('service worker script requests bypass the app-shell responder so explicit update checks can reach the server',async()=>{
 const h=await harness(),request={url:origin+'/sw.js',method:'GET',mode:'same-origin',credentials:'same-origin',headers:new Headers()};let intercepted=false;
 h.handlers.fetch({request,respondWith:()=>{intercepted=true;}});
 assert.equal(intercepted,false,'the browser must use the network response for its registration script');
 assert.equal((await h.request('/missing.js')).status,503,'unrelated missing assets remain blocked');
});
test('controlled build manifest is served from the active worker without network access',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/main-NEWabc12.js','NEW')],h=await harness('unused',{files});
 const response=await h.request('/build.json');assert.equal(response.status,200);assert.match(response.headers.get('Content-Type'),/^application\/json/);assert.equal(response.headers.get('Cache-Control'),'no-store');
 assert.deepEqual(await response.json(),{build:current,files});assert.deepEqual(h.network,[]);
});
test('controlled app navigations receive COOP/COEP while local assets retain their existing response',async()=>{const h=await harness();await h.put('babelshelf-product-'+current,'/index.html','NEW index');await h.put('babelshelf-product-'+previous,'/index.html','OLD index');const navigation=await h.request('/','navigate');assert.equal(await navigation.text(),'NEW index');assert.equal(navigation.headers.get('Cross-Origin-Opener-Policy'),'same-origin');assert.equal(navigation.headers.get('Cross-Origin-Embedder-Policy'),'require-corp');await h.put('babelshelf-product-'+current,'/assets/shared-AAAAAAAA.js','CURRENT');await h.put('babelshelf-product-'+previous,'/assets/shared-AAAAAAAA.js','OLD');const asset=await h.request('/assets/shared-AAAAAAAA.js');assert.equal(await asset.text(),'CURRENT');assert.equal(asset.headers.get('Cross-Origin-Embedder-Policy'),null);assert.equal((await h.request('/missing.js')).status,503);assert.deepEqual(h.network,[]);});
test('an old open page can read a missing hashed lazy module from its verified historical app cache after update',async()=>{const h=await harness();await h.put('babelshelf-product-'+previous,'/assets/pdf-engine-OLDabc12.js','OLD reader');const result=await h.request('/assets/pdf-engine-OLDabc12.js');assert.equal(result.status,200);assert.equal(await result.text(),'OLD reader');assert.deepEqual(h.network,[]);});
test('historical fallback cannot use arbitrary cache namespaces or old documents and never acquires missing resources',async()=>{const h=await harness();for(const name of ['foreign-data','babelshelf-product-not-a-build'])await h.put(name,'/assets/reader-OLDabc12.js','foreign');await h.put('babelshelf-product-'+previous,'/private.json','old private');assert.equal((await h.request('/assets/reader-OLDabc12.js')).status,503);assert.equal((await h.request('/private.json')).status,503);assert.equal((await h.request('/assets/absent-NONEabcd.js')).status,503);assert.equal((await h.request('/assets/reader-OLDabc12.js','cors','POST')).status,405);assert.deepEqual(h.network,[]);assert.equal((await h.request('https://unapproved.example/model')).status,503);assert.deepEqual(h.network,[]);assert.equal((await h.request('https://assets.example/model')).status,200);assert.deepEqual(h.network,['https://assets.example/model']);});
test('installation verifies every saved asset before completion and reports a bounded integrity failure',async()=>{const file={path:'./apple-touch-icon.png',bytes:3,sha256:createHash('sha256').update('NEW').digest('hex')};const h=await harness('NEW',{files:[file]});let work;h.handlers.install({waitUntil:p=>work=p});await work;assert.equal(await (await h.request('/apple-touch-icon.png')).text(),'NEW');assert.equal(h.network.length,1);const bad=await harness('BAD',{files:[file]});let failed;bad.handlers.install({waitUntil:p=>failed=p});await assert.rejects(failed,/verification/);assert.equal((await bad.request('/apple-touch-icon.png')).status,503);assert.deepEqual(JSON.parse(JSON.stringify(bad.installMessages)),[{type:'app-install-caches',build:current},{type:'app-update-install-failed',build:current,stage:'verify-response',index:0,errorName:'Error',status:200}]);});
test('installation reports a Cache Storage write failure without exposing response content',async()=>{const file={path:'./apple-touch-icon.png',bytes:3,sha256:createHash('sha256').update('NEW').digest('hex')},caches=storage(),open=caches.open.bind(caches);caches.open=async name=>{const cache=await open(name);return name==='babelshelf-product-'+current?{...cache,put:async()=>{throw new DOMException('private filesystem detail','QuotaExceededError');}}:cache;};const h=await harness('NEW',{caches,files:[file]});let work;h.handlers.install({waitUntil:p=>work=p});await assert.rejects(work);assert.deepEqual(JSON.parse(JSON.stringify(h.installMessages)),[{type:'app-install-caches',build:current},{type:'app-update-install-failed',build:current,stage:'store-asset',index:0,errorName:'QuotaExceededError',status:200}]);assert.deepEqual([...caches.entries.keys()],['babelshelf-product-'+current,'babelshelf-product-assets-v1']);});
test('an update reuses an exact historical app asset instead of duplicating it under Cache Storage quota pressure',async()=>{const file={path:'./apple-touch-icon.png',bytes:3,sha256:createHash('sha256').update('NEW').digest('hex')},caches=storage(),old=await harness('NEW',{caches,build:previous,files:[file]});await install(old);const open=caches.open.bind(caches);caches.open=async name=>{const cache=await open(name);return name==='babelshelf-product-'+current?{...cache,put:async(key,response)=>{if((typeof key==='string'?key:key.url)===origin+file.path)throw new DOMException('quota','QuotaExceededError');return cache.put(key,response);}}:cache;};const next=await harness('BAD',{caches,files:[file]});await install(next);assert.deepEqual(JSON.parse(JSON.stringify(next.installMessages)),[{type:'app-install-caches',build:current}]);assert.equal(await(await next.request('/apple-touch-icon.png')).text(),'NEW');let reply,work;next.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;assert.equal(reply.status,'ready');});
test('a shared-cache quota falls back to the new build cache without deleting old generations',async()=>{const file=pinned('./assets/new-NEWabc12.js','NEW'),caches=storage(),active=await harness('OLD',{caches,build:previous,files:[pinned('./index.html','OLD')]});await install(active);const open=caches.open.bind(caches);caches.open=async name=>{const cache=await open(name);return name==='babelshelf-product-assets-v1'?{...cache,put:async()=>{throw new DOMException('quota','QuotaExceededError');}}:cache;};const next=await harness('NEW',{caches,files:[file],activeBuild:previous});await install(next);assert.deepEqual(next.installMessages,[]);assert.ok(caches.entries.has('babelshelf-product-'+previous));assert.ok(await(await open('babelshelf-product-'+current)).match(new URL(file.path,origin+'/').href));assert.equal(await(await next.request('/assets/new-NEWabc12.js')).text(),'NEW');});
test('a three-generation update keeps fallback assets ready for the predecessor and local repair',async()=>{const oldAsset=pinned('./assets/old-OLDabc12.js','OLD'),index=pinned('./index.html','NEW'),file=pinned('./assets/runtime-NEWabc12.js','NEW'),caches=storage(),old=await harness('OLD',{caches,build:previous,files:[pinned('./index.html','OLD'),oldAsset]});await install(old);await(await caches.open('babelshelf-product-assets-v1')).delete(origin+'/.babelshelf-app-assets/'+oldAsset.sha256);const open=caches.open.bind(caches),sharedPool='babelshelf-product-assets-v1';caches.open=async name=>{const cache=await open(name);return name===sharedPool?{...cache,put:async()=>{throw new DOMException('quota','QuotaExceededError');}}:cache;};const middleBuild='3333333333333333',middle=await harness('NEW',{caches,build:middleBuild,files:[index,file],activeBuild:previous});await install(middle);assert.equal(middle.lifecycle.skipWaiting,1,'a predecessor missing an immutable asset can be replaced');const middleStatus=await new Promise(resolve=>{middle.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:resolve}]});setTimeout(()=>resolve(null),100);});assert.equal(middleStatus.status,'ready');const newest=await harness('NEW',{caches,build:current,files:[index,file],activeBuild:middleBuild});await install(newest);assert.equal(newest.lifecycle.skipWaiting,0,'the healthy predecessor remains in control until normal client adoption');const currentStatus=await new Promise(resolve=>{newest.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:resolve}]});setTimeout(()=>resolve(null),100);});assert.equal(currentStatus.status,'ready');newest.network.length=0;let repair,work;newest.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',localOnly:true,operationId:'repair-12345678'},ports:[{postMessage:value=>{repair=value;}}],waitUntil:p=>work=p});await work;assert.equal(repair.status,'ready');assert.deepEqual(newest.network,[]);});
test('a per-build cache quota failure preserves every prior app generation',async()=>{const file={path:'./fresh.txt',bytes:3,sha256:createHash('sha256').update('NEW').digest('hex')},caches=storage(),active=await harness('OLD',{caches,build:previous,files:[pinned('./index.html','OLD')]}),stale=await harness('OLD',{caches,build:'3333333333333333',files:[pinned('./index.html','OLD')]});await install(active);await install(stale);const open=caches.open.bind(caches);caches.open=async name=>{const cache=await open(name);return name==='babelshelf-product-'+current?{...cache,put:async()=>{throw new DOMException('quota','QuotaExceededError');}}:cache;};const next=await harness('NEW',{caches,files:[file],activeBuild:previous});let work;next.handlers.install({waitUntil:p=>work=p});await assert.rejects(work);assert.deepEqual([...caches.entries.keys()],['babelshelf-product-'+previous,'babelshelf-product-assets-v1','babelshelf-product-3333333333333333','babelshelf-product-'+current]);assert.deepEqual(JSON.parse(JSON.stringify(next.installMessages)),[{type:'app-update-install-failed',build:current,stage:'store-asset',index:0,errorName:'QuotaExceededError',status:200}]);});
test('a Cache Storage quota failure preserves prior app generations even with multiple tabs open',async()=>{const file={path:'./fresh.txt',bytes:3,sha256:createHash('sha256').update('NEW').digest('hex')},caches=storage(),stale=await harness('OLD',{caches,build:'3333333333333333',files:[pinned('./index.html','OLD')]});await install(stale);const open=caches.open.bind(caches);caches.open=async name=>{const cache=await open(name);return name==='babelshelf-product-'+current?{...cache,put:async()=>{throw new DOMException('quota','QuotaExceededError');}}:cache;};const next=await harness('NEW',{caches,files:[file],activeBuild:previous,clientCount:2});let work;next.handlers.install({waitUntil:p=>work=p});await assert.rejects(work);assert.ok(caches.entries.has('babelshelf-product-3333333333333333'));});

async function install(h){let work;h.handlers.install({waitUntil:p=>work=p});await work;}
test('external request failures distinguish unavailable network from explicit offline mode',async()=>{
 const connection=connectionDatabase(true),h=await harness('unused',{connection,fetcher:async()=>{throw new TypeError('network unavailable')}});
 const failed=await h.request('https://assets.example/model');assert.equal(failed.status,503);assert.equal(failed.headers.get('x-babelshelf-failure'),'network');assert.equal(await failed.text(),'Network request failed');
 connection.set(false);const offline=await h.request('https://assets.example/model');assert.equal(offline.status,503);assert.equal(offline.headers.get('x-babelshelf-failure'),'offline');assert.equal(await offline.text(),'App is offline');
});
test('external servers cannot set the service worker network-failure marker',async()=>{
 for(const [body,marker] of [[null,'network'],['server body','offline']]){
  const h=await harness('unused',{fetcher:async()=>new Response(body,{status:503,headers:{'x-babelshelf-failure':marker}})});
  const response=await h.request('https://assets.example/model');assert.equal(response.status,503);assert.equal(response.headers.get('x-babelshelf-failure'),null);
 }
});
test('offline asset delivery uses a valid shared copy over a corrupt direct copy',async()=>{
 const file=pinned('./assets/shell-ABCDEFGH.js','SCRIPT'),caches=storage();
 const old=await harness('SCRIPT',{files:[file],caches,build:previous});await install(old);
 const currentWorker=await harness('SCRIPT',{files:[file],caches,build:current});await install(currentWorker);currentWorker.network.length=0;
 await currentWorker.put('babelshelf-product-'+current,'/assets/shell-ABCDEFGH.js','BROKEN');
 assert.equal(await(await currentWorker.request('/assets/shell-ABCDEFGH.js')).text(),'SCRIPT');
 let work,reply;currentWorker.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'ready','a verified alternate is usable without a repair download');
 assert.deepEqual(currentWorker.network,[]);
});
test('offline asset delivery rejects corrupt historical shared bytes',async()=>{
 const file=pinned('./assets/shell-ABCDEFGH.js','SCRIPT'),caches=storage();
 const old=await harness('SCRIPT',{files:[file],caches,build:previous});await install(old);
 const currentWorker=await harness('SCRIPT',{files:[file],caches,build:current});await install(currentWorker);currentWorker.network.length=0;
 caches.entries.get('babelshelf-product-assets-v1').set(origin+'/.babelshelf-app-assets/'+file.sha256,new Response('BROKEN'));
 assert.equal((await currentWorker.request('/assets/shell-ABCDEFGH.js')).status,503);
 assert.deepEqual(currentWorker.network,[]);
});
test('offline navigation can recover the identical verified shell from a previous build',async()=>{
 const file=pinned('./index.html','INDEX'),caches=storage();
 const old=await harness('INDEX',{files:[file],caches,build:previous});await install(old);
 const now=await harness('INDEX',{files:[file],caches,build:current});await install(now);now.network.length=0;
 await now.put('babelshelf-product-'+current,'/index.html','BROKEN');
 const response=await now.request('/','navigate');assert.equal(response.status,200);assert.equal(await response.text(),'INDEX');
 let work,reply;now.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;assert.equal(reply.status,'ready');
 await now.put('babelshelf-product-'+previous,'/index.html','OTHER');assert.equal((await now.request('/','navigate')).status,503);
 now.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;assert.equal(reply.status,'missing');assert.deepEqual(now.network,[]);
});
test('offline shell check verifies cached bytes and detects missing or corrupt assets without network',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/shell-ABCDEFGH.js','SCRIPT')];
 const h=await harness(url=>String(url).endsWith('index.html')?'INDEX':'SCRIPT',{files});await install(h);h.network.length=0;
 const check=async()=>{let work,reply;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'check-app-shell'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;return reply;};
 assert.equal((await check()).status,'ready');
 const shared=h.caches.entries.get('babelshelf-product-assets-v1');const key=origin+'/.babelshelf-app-assets/'+files[1].sha256;
 shared.delete(key);assert.equal((await check()).status,'missing');
 shared.set(key,new Response('BROKEN'));assert.equal((await check()).status,'missing');
 assert.deepEqual(h.network,[]);
});
test('explicit shell repair fetches only missing or corrupt pinned assets and preserves good files',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/shell-ABCDEFGH.js','SCRIPT'),pinned('./assets/other-ABCDEFGH.js','OTHER')];
 const connection=connectionDatabase(),h=await harness(url=>String(url).endsWith('index.html')?'INDEX':String(url).includes('/shell-')?'SCRIPT':'OTHER',{files,connection});await install(h);
 const shared=h.caches.entries.get('babelshelf-product-assets-v1');shared.delete(origin+'/.babelshelf-app-assets/'+files[1].sha256);h.network.length=0;
 let work,reply;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',operationId:'repair-test-1'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'ready');assert.deepEqual(h.network,[origin+'/assets/shell-ABCDEFGH.js']);
 assert.equal(await(await h.request('/assets/shell-ABCDEFGH.js')).text(),'SCRIPT');assert.equal(await(await h.request('/assets/other-ABCDEFGH.js')).text(),'OTHER');
 await h.put('babelshelf-product-'+current,'/assets/shell-ABCDEFGH.js','BROKEN');connection.set(false);h.network.length=0;
 h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',operationId:'repair-test-5',localOnly:true},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'ready');assert.deepEqual(h.network,[]);assert.equal(await(await h.request('/assets/shell-ABCDEFGH.js')).text(),'SCRIPT');
});
test('shell repair does not fetch when the stored connection setting is Offline',async()=>{
 const connection=connectionDatabase(),file=pinned('./index.html','INDEX'),h=await harness('INDEX',{files:[file],connection});await install(h);
 h.caches.entries.get('babelshelf-product-'+current).delete(origin+'/index.html');connection.set(false);h.network.length=0;
 let work,reply;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',operationId:'repair-offline-1'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'offline');assert.deepEqual(h.network,[]);
});
test('local-only shell repair never fetches missing files even if app networking is Online',async()=>{
 const connection=connectionDatabase(true),file=pinned('./index.html','INDEX'),h=await harness('INDEX',{files:[file],connection});await install(h);
 h.caches.entries.get('babelshelf-product-'+current).delete(origin+'/index.html');h.network.length=0;
 let work,reply;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',operationId:'repair-local-1',localOnly:true},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'disconnected');assert.deepEqual(h.network,[]);
});
test('shell repair rejects foreign clients and refuses incorrect downloaded bytes',async()=>{
 let corrupt=false;const files=[pinned('./index.html','INDEX'),pinned('./assets/shell-ABCDEFGH.js','SCRIPT')];
 const h=await harness(url=>String(url).endsWith('index.html')?'INDEX':corrupt?'BROKEN':'SCRIPT',{files});await install(h);
 h.caches.entries.get('babelshelf-product-assets-v1').delete(origin+'/.babelshelf-app-assets/'+files[1].sha256);h.network.length=0;
 let reply;h.handlers.message({source:{type:'window',id:'foreign',url:'https://foreign.example/'},data:{type:'repair-app-shell',operationId:'repair-test-2'},ports:[{postMessage:value=>{reply=value;}}]});
 assert.equal(reply.status,'failed');assert.deepEqual(h.network,[]);
 corrupt=true;let work;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'repair-app-shell',operationId:'repair-test-3'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});await work;
 assert.equal(reply.status,'failed');assert.equal((await h.request('/assets/shell-ABCDEFGH.js')).status,503);
 assert.match(await(await h.request('/','navigate')).text(),/<h1>Repair app<\/h1>/);assert.equal(await(await h.request('/index.html')).text(),'INDEX');
});
test('a timed-out shell repair can be cancelled without storing an unfinished download',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/shell-ABCDEFGH.js','SCRIPT')];let stalled=false,started;
 const begin=new Promise(resolve=>{started=resolve;});
 const h=await harness('unused',{files,fetcher:(url,init)=>{if(stalled&&String(url).includes('/shell-')){started();return new Promise((_,reject)=>init.signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true}));}return Promise.resolve(new Response(String(url).endsWith('index.html')?'INDEX':'SCRIPT'));}});
 await install(h);h.caches.entries.get('babelshelf-product-assets-v1').delete(origin+'/.babelshelf-app-assets/'+files[1].sha256);stalled=true;
 const source={type:'window',id:'tab',url:origin+'/'};let work,reply;h.handlers.message({source,data:{type:'repair-app-shell',operationId:'repair-test-4'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>work=p});
 await begin;h.handlers.message({source,data:{type:'cancel-app-shell-repair',operationId:'repair-test-4'}});await work;
 assert.equal(reply.status,'failed');assert.equal((await h.request('/assets/shell-ABCDEFGH.js')).status,503);
 assert.match(await(await h.request('/','navigate')).text(),/<h1>Repair app<\/h1>/);assert.equal(await(await h.request('/index.html')).text(),'INDEX');
});
const pinned=(path,body)=>({path,bytes:Buffer.byteLength(body),sha256:createHash('sha256').update(body).digest('hex')});

test('an unavailable navigation returns a self-contained repair UI without network or data access',async()=>{
 const connection={open(){throw Error('Recovery must not open user data');}},files=[pinned('./index.html','INDEX'),pinned('./assets/main-NEWabc12.js','NEW')];
 const h=await harness('NEW',{files,connection});
 for(const path of ['/','/index.html','/?prepare=1']){
  const response=await h.request(path,'navigate'),body=await response.text();
  assert.equal(response.status,503);assert.match(response.headers.get('Content-Type'),/^text\/html/);
  assert.equal(response.headers.get('Cache-Control'),'no-store');assert.equal(response.headers.get('Cross-Origin-Embedder-Policy'),'require-corp');
  assert.match(body,/<button[^>]*>Repair app online<\/button>/);assert.match(body,/<button[^>]*>Update app online<\/button>/);
  assert.doesNotMatch(body,/<script[^>]+src=|<link[^>]+href=/);
  const script=body.match(/<script>([\s\S]+)<\/script>/)[1];
  assert.ok(response.headers.get('Content-Security-Policy').includes("'sha256-"+createHash('sha256').update(script.replace(/\r\n/g,'\n')).digest('base64')+"'"));
 }
 assert.deepEqual(h.network,[]);
});

test('explicit startup recovery repairs only the app shell while data/model networking stays Offline',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/main-NEWabc12.js','NEW'),{...pinned('./assets/model-RUNTIME1.wasm','RUNTIME'),roles:['speech']}];
 const connection=connectionDatabase(false),h=await harness(url=>String(url).endsWith('index.html')?'INDEX':'NEW',{files,connection});
 let work,reply;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'recover-app-shell',operationId:'recovery-test-1'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{work=value;}});await work;
 assert.equal(reply.status,'ready');assert.deepEqual(h.network,[origin+'/index.html',origin+'/assets/main-NEWabc12.js']);
 assert.equal(await(await h.request('/','navigate')).text(),'INDEX');
 assert.equal((await h.request('https://assets.example/model')).status,503);
 assert.equal((await h.request('/assets/model-RUNTIME1.wasm')).status,503);assert.equal(h.network.length,2);
});

test('startup recovery retains source validation and local-only acquisition restrictions',async()=>{
 const h=await harness('INDEX',{files:[pinned('./index.html','INDEX')]});
 for(const source of [{type:'window',id:'tab',url:'https://foreign.example/'},{type:'serviceworker',id:'tab',url:origin+'/'}]){
  let reply;h.handlers.message({source,data:{type:'recover-app-shell',operationId:'recovery-test-2'},ports:[{postMessage:value=>{reply=value;}}]});assert.equal(reply.status,'failed');
 }
 let reply,work;h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:'recover-app-shell',operationId:'recovery-test-3',localOnly:true},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{work=value;}});await work;
 assert.equal(reply.status,'disconnected');assert.deepEqual(h.network,[]);
});
test('installation treats an exact concurrent cache write as success but rejects conflicting bytes',async()=>{
 const files=[pinned('./index.html','INDEX'),pinned('./assets/main-NEWabc12.js','NEW')],body=url=>String(url).endsWith('index.html')?'INDEX':'NEW';
 for(const target of ['asset','manifest']){
  const caches=storage(),originalOpen=caches.open;let injected=false;
  caches.open=async name=>{const cache=await originalOpen(name);return {...cache,put:async(key,response)=>{await cache.put(key,response);if(!injected&&(target==='asset'?name==='babelshelf-product-assets-v1'&&String(key).includes('/.babelshelf-app-assets/'):name==='babelshelf-product-'+current&&String(key).endsWith('/.babelshelf-app-manifest-v1'))){injected=true;throw new DOMException('Entry already exists','InvalidAccessError');}}};};
  const h=await harness(body,{caches,files});await install(h);assert.equal(injected,true,target);assert.equal(await(await h.request('/assets/main-NEWabc12.js')).text(),'NEW');
 }
 const caches=storage(),originalOpen=caches.open;let injected=false;
 caches.open=async name=>{const cache=await originalOpen(name);return {...cache,put:async(key,response)=>{if(!injected&&name==='babelshelf-product-assets-v1'&&String(key).includes('/.babelshelf-app-assets/')){injected=true;await cache.put(key,new Response('BAD'));throw new DOMException('Entry already exists','InvalidAccessError');}return cache.put(key,response);}};};
 const invalid=await harness(body,{caches,files});await assert.rejects(install(invalid),/Entry already exists/);assert.equal(injected,true);
});
let roleOperation=0;
async function prepareRole(h,role,clientId='tab-a',acquire=true){
 let result,work;
 h.handlers.message({source:{id:clientId,url:origin+'/',type:'window'},data:{type:'prepare-product-assets',role,operationId:'test-op-'+String(++roleOperation).padStart(4,'0'),acquire},ports:[{postMessage:value=>{result=value;}}],waitUntil:value=>{work=value;}});
 if(work)await work;
 return result;
}
test('runtime preparation reports actual incoming bytes before the file completes',async()=>{
 let resume;const gate=new Promise(resolve=>{resume=resolve;}),files=[{...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']}];
 const h=await harness('unused',{files,fetcher:()=>Promise.resolve(new Response(new ReadableStream({async start(controller){controller.enqueue(new TextEncoder().encode('RUN'));await gate;controller.enqueue(new TextEncoder().encode('TIME'));controller.close();}})))});
 const source={type:'window',id:'tab-a',url:origin+'/'},replies=[];let work,first;
 const gotProgress=new Promise(resolve=>{first=resolve;});
 h.handlers.message({source,data:{type:'prepare-product-assets',role:'speech',operationId:'stream-op-0001',acquire:true},ports:[{postMessage:value=>{replies.push(value);if(value.status==='progress'&&value.completed===0)first();}}],waitUntil:value=>work=value});
 let timer;try{await Promise.race([gotProgress,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('No partial progress')),2000);})]);assert.equal(replies[0].bytes,3);assert.equal(replies[0].totalBytes,7);}finally{clearTimeout(timer);resume();}
 await work;assert.equal(replies.at(-1).status,'prepared');assert.equal(replies.at(-1).bytes,7);assert.equal(replies.at(-1).downloadedBytes,7);
});
test('runtime preparation failure reports the partial verified-stream transfer size',async()=>{
 const file={...pinned('./assets/speech-ABCDEFGH.wasm','GOOD'),roles:['speech']},h=await harness('BAD',{files:[file]});const result=await prepareRole(h,'speech');assert.equal(result.status,'failed');assert.equal(result.downloadedBytes,3);assert.equal(result.code,'runtime-integrity-error');assert.match(result.error,/verification/i);
});
test('large runtime assets resume from verified build-pinned chunks after a network interruption',async()=>{
 const bytes=new TextEncoder().encode('RUNTIME'),left=bytes.slice(0,3),right=bytes.slice(3),digest=value=>createHash('sha256').update(value).digest('hex'),parts=[left,right].map((value,index)=>({path:`./runtime-parts/${digest(bytes)}-${String(index).padStart(4,'0')}.bin`,sha256:digest(value),bytes:value.length})),file={path:'./assets/runtime-ABCDEFGH.wasm',bytes:bytes.length,sha256:digest(bytes),roles:['speech'],parts};let failSecond=true;
 const h=await harness('unused',{files:[file],fetcher:async url=>{if(String(url).endsWith(parts[0].path.slice(1)))return new Response(left);if(String(url).endsWith(parts[1].path.slice(1))){if(failSecond)throw TypeError('Connection dropped');return new Response(right);}throw Error('Unexpected URL');}});
 const first=await prepareRole(h,'speech');assert.equal(first.status,'failed');assert.equal(first.code,'runtime-network-error');assert.equal(first.downloadedBytes,left.length);
 const shared=h.caches.entries.get('babelshelf-product-assets-v1');assert.ok(shared.has(origin+'/.babelshelf-app-assets/'+parts[0].sha256));assert.equal(shared.has(origin+'/.babelshelf-app-assets/'+file.sha256),false);
 failSecond=false;h.network.length=0;const resumed=await prepareRole(h,'speech');assert.equal(resumed.status,'prepared',JSON.stringify(resumed));assert.equal(resumed.bytes,bytes.length);assert.equal(resumed.downloadedBytes,right.length);assert.deepEqual(h.network,[origin+parts[1].path.slice(1)]);
 const cached=await h.request(file.path.slice(1));assert.equal(await cached.text(),'RUNTIME');assert.equal(cached.headers.get('Content-Type'),'application/wasm');assert.equal(shared.has(origin+'/.babelshelf-app-assets/'+parts[0].sha256),false);assert.equal(shared.has(origin+'/.babelshelf-app-assets/'+parts[1].sha256),false);
});
test('a disconnected runtime request reports a safe network failure without leaking the request URL',async()=>{
 const file={...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']};
 const h=await harness('unused',{files:[file],fetcher:()=>{throw TypeError('Failed to fetch https://assets.example/runtime.wasm?token=private');}});
 const result=await prepareRole(h,'speech');
 assert.equal(result.status,'failed');assert.equal(result.code,'runtime-network-error');assert.equal(result.error,'App runtime network request failed');assert.equal(result.downloadedBytes,0);
});
test('stopping a streaming runtime download does not commit its completed bytes',async()=>{
 let resume;const gate=new Promise(resolve=>{resume=resolve;}),file={...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']};
 const h=await harness('unused',{files:[file],fetcher:()=>Promise.resolve(new Response(new ReadableStream({async start(controller){controller.enqueue(new TextEncoder().encode('RUN'));await gate;controller.enqueue(new TextEncoder().encode('TIME'));controller.close();}})))});
 const source={type:'window',id:'tab-a',url:origin+'/'},replies=[];let work,first;const gotProgress=new Promise(resolve=>{first=resolve;});
 h.handlers.message({source,data:{type:'prepare-product-assets',role:'speech',operationId:'stream-op-0002',acquire:true},ports:[{postMessage:value=>{replies.push(value);if(value.status==='progress'&&value.completed===0)first();}}],waitUntil:value=>work=value});
 let timer;try{await Promise.race([gotProgress,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('No partial progress')),2000);})]);h.handlers.message({source,data:{type:'cancel-product-assets',operationId:'stream-op-0002'}});}finally{clearTimeout(timer);resume();}
 await work;assert.equal(replies.at(-1).status,'failed');assert.equal(replies.at(-1).code,'stopped');assert.match(replies.at(-1).error,/Stopped/);
 assert.equal(h.caches.entries.get('babelshelf-product-assets-v1').has(origin+'/.babelshelf-app-assets/'+file.sha256),false);
});

test('an aborted feature-runtime fetch is reported as stopped, not as a runtime setup error',async()=>{
 const file={...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']};let started;
 const fetchStarted=new Promise(resolve=>{started=resolve;});
 const h=await harness('unused',{files:[file],fetcher:(_url,{signal})=>new Promise((_resolve,reject)=>{started();signal.addEventListener('abort',()=>reject(new DOMException('The operation was aborted.','AbortError')),{once:true});})});
 const source={type:'window',id:'tab-a',url:origin+'/'},operationId='abort-runtime-0001';let work,reply;
 h.handlers.message({source,data:{type:'prepare-product-assets',role:'speech',operationId,acquire:true},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{work=value;}});
 await fetchStarted;h.handlers.message({source,data:{type:'cancel-product-assets',operationId}});await work;
 assert.equal(reply.status,'failed');assert.equal(reply.code,'stopped');assert.equal(reply.downloadedBytes,0);
});

test('cold offline runtime inspection survives network revocation during a local cache read',async()=>{
 for(const present of [true,false]){
  const file={...pinned('./assets/decision-ABCDEFGH.wasm','RUNTIME'),roles:['decision']};
  const connection=connectionDatabase(false),caches=storage(),open=caches.open;
  const pool=await open('babelshelf-product-assets-v1');
  if(present)await pool.put(origin+'/.babelshelf-app-assets/'+file.sha256,new Response('RUNTIME'));
  const reading=Promise.withResolvers(),resume=Promise.withResolvers();
  caches.open=async name=>{
   const cache=await open(name);
   return {...cache,async match(key){reading.resolve();await resume.promise;return cache.match(key);}};
  };
  const h=await harness('unused',{files:[file],connection,caches});
  const pending=prepareRole(h,'decision','restored-tab',false);
  await reading.promise;
  let offline,reply;
  h.handlers.message({source:{type:'window',id:'tab-a',url:origin+'/'},data:{type:'network-offline'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{offline=value;}});
  await offline;
  resume.resolve();
  const result=await pending;
  assert.equal(reply.offline,true);
  assert.equal(present?result.status:result.code,present?'prepared':'runtime-not-prepared');
  assert.equal(result.downloadedBytes,0);
  assert.deepEqual(h.network,[]);
 }
});

test('a local runtime check reports a rejected cache open without waiting for a transport timeout',async()=>{
 const file={...pinned('./assets/decision-ABCDEFGH.wasm','RUNTIME'),roles:['decision']};
 const caches=storage();
 caches.open=async()=>{throw new DOMException('Storage is full','QuotaExceededError');};
 const h=await harness('unused',{files:[file],caches});
 const result=await prepareRole(h,'decision','restored-tab',false);
 assert.equal(result.code,'runtime-storage-error');
 assert.equal(result.downloadedBytes,0);
 assert.deepEqual(h.network,[]);
});

test('a network-mode switch during feature-runtime fetch is reported as Downloads off',async()=>{
 const file={...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']},connection=connectionDatabase(true);let started;
 const fetchStarted=new Promise(resolve=>{started=resolve;});
 const h=await harness('unused',{files:[file],connection,fetcher:(_url,{signal})=>new Promise((_resolve,reject)=>{started();signal.addEventListener('abort',()=>reject(new DOMException('The operation was aborted.','AbortError')),{once:true});})});
 const source={type:'window',id:'tab-a',url:origin+'/'},operationId='offline-runtime-0001';let work,reply,offlineWork,offlineReply;
 h.handlers.message({source,data:{type:'prepare-product-assets',role:'speech',operationId,acquire:true},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{work=value;}});
 await fetchStarted;connection.set(false);
 h.handlers.message({source,data:{type:'network-offline'},ports:[{postMessage:value=>{offlineReply=value;}}],waitUntil:value=>{offlineWork=value;}});
 await Promise.all([work,offlineWork]);assert.equal(offlineReply.offline,true);assert.equal(reply.status,'failed');assert.equal(reply.code,'downloads-off');
});

test('a verification TypeError is not misclassified as a network failure',async()=>{
 const file={...pinned('./assets/speech-ABCDEFGH.wasm','RUNTIME'),roles:['speech']};
 const crypto={subtle:{digest:async()=>{throw new TypeError('digest operation failed');}}};
 const h=await harness('RUNTIME',{files:[file],crypto});const result=await prepareRole(h,'speech');
 assert.equal(result.status,'failed');assert.equal(result.code,'runtime-setup-error');
});

test('custom tool QuickJS assets are excluded from first-install shell and acquired only on explicit preparation',async()=>{
 const files=[pinned('./index.html','INDEX'),{...pinned('./assets/custom-tool-worker-ABCDEFGH.js','TOOL-WORKER'),roles:['custom-tools']},{...pinned('./assets/emscripten-module-ABCDEFGH.wasm','QUICKJS-WASM'),roles:['custom-tools']}],body=url=>String(url).endsWith('index.html')?'INDEX':String(url).includes('custom-tool-worker-')?'TOOL-WORKER':'QUICKJS-WASM',h=await harness(body,{files});
 await install(h);assert.deepEqual(h.network,[origin+'/index.html']);assert.equal((await h.request('/assets/custom-tool-worker-ABCDEFGH.js')).status,503);
 const prepared=await prepareRole(h,'custom-tools');assert.equal(prepared.status,'prepared');assert.equal(prepared.assets,2);assert.equal(prepared.downloadedBytes,files[1].bytes+files[2].bytes);assert.equal(await(await h.request('/assets/custom-tool-worker-ABCDEFGH.js')).text(),'TOOL-WORKER');assert.equal(await(await h.request('/assets/emscripten-module-ABCDEFGH.wasm')).text(),'QUICKJS-WASM');
 const cached=await prepareRole(h,'custom-tools','tab-a',false);assert.equal(cached.status,'prepared');assert.equal(cached.downloadedBytes,0);
});
test('inference and PDF worker bundles are fetched only when their exact feature runtime is prepared',async()=>{
 const features=[
  ['decision-worker-ABCDEFGH.js','decision'],['speech-worker-ABCDEFGH.js','speech'],['speech-assets-worker-ABCDEFGH.js','speech'],['vision-worker-ABCDEFGH.js','vision'],
  ['lfm-text-worker-ABCDEFGH.js','text-wllama'],
  ['qwen3-text-worker-ABCDEFGH.js','text-wllama'],['lfm3-compat-ABCDEFGH.wasm','text-lfm3'],['pdf.worker.min-ABCDEFGH.mjs','pdf']
 ];
 const files=[pinned('./index.html','INDEX'),...features.map(([name,role])=>({...pinned('./assets/'+name,name),roles:[role]}))];
 const h=await harness(url=>url.endsWith('/index.html')?'INDEX':features.find(([name])=>url.endsWith('/'+name))?.[0]??'UNKNOWN',{files});
 await install(h);assert.deepEqual(h.network,[origin+'/index.html']);
 for(const [name] of features)assert.equal((await h.request('/assets/'+name)).status,503,name+' is optional before preparation');
 const groups=new Map();for(const feature of features){const [name,role]=feature,group=groups.get(role)??[];group.push(name);groups.set(role,group);}
 for(const [role,names] of groups){
  const prepared=await prepareRole(h,role);assert.equal(prepared.status,'prepared',role+' prepares its feature bundles');
  for(const name of names)assert.equal(await(await h.request('/assets/'+name)).text(),name);
 }
 assert.deepEqual(h.network,[origin+'/index.html',...features.map(([name])=>origin+'/assets/'+name)]);
});

test('an app update installs the new LFM3 worker and retains unchanged prepared runtime offline',async()=>{
 const caches=storage(),connection=connectionDatabase();
 const wasm={...pinned('./assets/lfm3-compat-ABCDEFGH.wasm','WASM'),roles:['text-lfm3']};
 const oldWorker={...pinned('./assets/lfm3-text-worker-OLDabc12.js','OLD'),roles:['text-lfm3']};
 const newWorker={...pinned('./assets/lfm3-text-worker-NEWabc12.js','NEW'),roles:['text-lfm3'],shell:true};
 const old=await harness(url=>String(url).includes('compat')?'WASM':'OLD',{caches,connection,build:previous,files:[oldWorker,wasm]});
 await install(old);assert.equal((await prepareRole(old,'text-lfm3')).status,'prepared');
 const updated=await harness('NEW',{caches,connection,build:current,files:[newWorker,wasm]});
 await install(updated);assert.deepEqual(updated.network,[origin+'/assets/lfm3-text-worker-NEWabc12.js']);
 connection.set(false);updated.network.length=0;
 assert.equal((await prepareRole(updated,'text-lfm3','tab-a',false)).status,'prepared');
 assert.equal(await(await updated.request('/assets/lfm3-text-worker-NEWabc12.js')).text(),'NEW');
 assert.equal(await(await updated.request('/assets/lfm3-compat-ABCDEFGH.wasm')).text(),'WASM');
 assert.deepEqual(updated.network,[]);
 caches.entries.get('babelshelf-product-assets-v1').delete(origin+'/.babelshelf-app-assets/'+newWorker.sha256);
 assert.equal((await prepareRole(updated,'text-lfm3','tab-a',false)).status,'failed','missing worker must not report a prepared runtime');
 caches.entries.get('babelshelf-product-assets-v1').set(origin+'/.babelshelf-app-assets/'+newWorker.sha256,new Response('CORRUPT'));
 assert.equal((await prepareRole(updated,'text-lfm3','tab-a',false)).status,'failed','corrupt worker must not report a prepared runtime');
 caches.entries.get('babelshelf-product-assets-v1').set(origin+'/.babelshelf-app-assets/'+newWorker.sha256,new Response('NEW'));
 caches.entries.get('babelshelf-product-assets-v1').set(origin+'/.babelshelf-app-assets/'+wasm.sha256,new Response('CORRUPT'));
 assert.equal((await prepareRole(updated,'text-lfm3','tab-a',false)).status,'failed','corrupt runtime must not report prepared');
 assert.deepEqual(updated.network,[]);
});

test('install, repair and recovery cache a binary license at its original path even when the host omits archives',async()=>{
 const html='<!doctype html><title>Transport</title>',archive='source bytes';
 const files=[{...pinned('./index.html',html),downloadPath:'./offline-shell-test.bin'},
  {...pinned('./licenses/source.tar.gz',archive),downloadPath:'./asset-test.bin'}];
 for(const action of ['install','repair-app-shell','recover-app-shell']){
  const connection=connectionDatabase(action!=='recover-app-shell');
  const h=await harness('unused',{files,connection,fetcher:async url=>{
   if(url===origin+'/offline-shell-test.bin')return new Response(html,{headers:{'Content-Type':'application/octet-stream','Content-Encoding':'gzip','Content-Length':'12'}});
   if(url===origin+'/asset-test.bin')return new Response(archive,{headers:{'Content-Type':'application/octet-stream'}});
   return new Response(null,{status:404});
  }});
  if(action==='install')await install(h);
  else{
   let work,reply;
   h.handlers.message({source:{type:'window',id:'tab',url:origin+'/'},data:{type:action,operationId:'archive-check'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>{work=value;}});
   await work;assert.equal(reply.status,'ready',action);
  }
  assert.deepEqual(h.network,[origin+'/offline-shell-test.bin',origin+'/asset-test.bin']);
  connection.set(false);h.network.length=0;
  const page=await h.request('/','navigate');
  assert.equal(await page.text(),html);
  assert.equal(page.headers.get('content-type'),'text/html; charset=utf-8');
  assert.equal(page.headers.has('content-encoding'),false);
  assert.equal(page.headers.has('content-length'),false);
  const saved=await h.request('/licenses/source.tar.gz');
  assert.equal(await saved.text(),archive);
  assert.equal(saved.headers.get('content-type'),'application/octet-stream');
  assert.deepEqual(h.network,[]);
 }
});
test('binary shell transport retains exact verified HTML and refuses modified transport bytes',async()=>{
 const html='<!doctype html><title>Verified shell</title>',file={...pinned('./index.html',html),downloadPath:'./offline-shell-pinned.bin'};
 const h=await harness(url=>String(url).endsWith('.bin')?html:html+'<script>injected()</script>',{files:[file]});await install(h);
 assert.deepEqual(h.network,[origin+'/offline-shell-pinned.bin']);
 const response=await h.request('/','navigate');assert.equal(await response.text(),html);assert.equal(response.headers.get('content-type'),'text/html; charset=utf-8');assert.equal(response.redirected,false);
 h.network.length=0;assert.equal((await h.request('/offline-shell-pinned.bin')).status,503);assert.deepEqual(h.network,[]);
 const bad=await harness(html+'<script>injected()</script>',{files:[file]});await assert.rejects(install(bad),/verification/);assert.equal((await bad.request('/','navigate')).status,503);
});
test('new generations share identical verified binaries while each keeps its own shell',async()=>{const files=[pinned('./index.html','INDEX'),pinned('./assets/reader-SHARED12.wasm','BINARY')],body=url=>String(url).endsWith('index.html')?'INDEX':'BINARY',first=await harness(body,{files});await install(first);const second=await harness(body,{files,caches:first.caches,build:'3333333333333333'});await install(second);assert.deepEqual(second.network,[origin+'/index.html']);assert.equal(await (await second.request('/assets/reader-SHARED12.wasm')).text(),'BINARY');assert.equal(first.caches.entries.get('babelshelf-product-'+current).has(origin+'/assets/reader-SHARED12.wasm'),false);assert.equal(await (await second.request('/','navigate')).text(),'INDEX');});
test('feature runtime assets are not installed until their exact feature is explicitly prepared',async()=>{
 const files=[pinned('./index.html','INDEX'),{...pinned('./assets/ort-RUNTIM12.wasm','RUNTIME'),roles:['speech']}],body=url=>String(url).endsWith('index.html')?'INDEX':'RUNTIME',h=await harness(body,{files});await install(h);
 assert.deepEqual(h.network,[origin+'/index.html']);assert.equal((await h.request('/assets/ort-RUNTIM12.wasm')).status,503);
 const prepared=await prepareRole(h,'speech');assert.equal(prepared.status,'prepared');assert.equal(prepared.assets,1);assert.deepEqual(h.network,[origin+'/index.html',origin+'/assets/ort-RUNTIM12.wasm']);
 assert.equal(await(await h.request('/assets/ort-RUNTIM12.wasm')).text(),'RUNTIME');
});
test('feature preparation fails closed for unknown roles, unauthorized contexts, corrupt bytes and disabled downloads',async()=>{
 const files=[pinned('./index.html','INDEX'),{...pinned('./assets/ort-RUNTIM12.wasm','RUNTIME'),roles:['speech']}],body=url=>String(url).endsWith('index.html')?'INDEX':'CORRUPT',h=await harness(body,{files});await install(h);
 const unknown=await prepareRole(h,'unknown');assert.equal(unknown.status,'failed');assert.equal(unknown.code,'runtime-assets-unavailable');assert.deepEqual(h.network,[origin+'/index.html']);
 let unauthorized;h.handlers.message({source:{id:'foreign',url:'https://evil.example/',type:'window'},data:{type:'prepare-product-assets',role:'speech'},ports:[{postMessage:value=>{unauthorized=value;}}],waitUntil(){}});assert.equal(unauthorized.status,'failed');assert.equal(unauthorized.code,'invalid-request');assert.deepEqual(h.network,[origin+'/index.html']);
 const corrupt=await prepareRole(h,'speech');assert.equal(corrupt.status,'failed');assert.equal(corrupt.code,'runtime-integrity-error');assert.match(corrupt.error,/verification/);assert.equal((await h.request('/assets/ort-RUNTIME12.wasm')).status,503);
});
test('cached feature runtimes remain usable offline; missing pieces are never acquired after Offline',async()=>{
 const files=[pinned('./index.html','INDEX'),{...pinned('./assets/ort-RUNTIM12.wasm','RUNTIME'),roles:['speech']},{...pinned('./assets/ort-MISSIN12.wasm','MISSING'),roles:['speech']}],body=url=>String(url).endsWith('index.html')?'INDEX':String(url).includes('RUNTIM')?'RUNTIME':'MISSING',connection=connectionDatabase(true),h=await harness(body,{files,connection});await install(h);
 const partial=await prepareRole(h,'speech');assert.equal(partial.status,'prepared');connection.set(false);const pool=h.caches.entries.get('babelshelf-product-assets-v1');pool.delete(origin+'/.babelshelf-app-assets/'+files[2].sha256);
 assert.equal(await(await h.request('/assets/ort-RUNTIM12.wasm')).text(),'RUNTIME');const failed=await prepareRole(h,'speech');assert.equal(failed.status,'failed');assert.equal(failed.code,'downloads-off');assert.match(failed.error,/Downloads are off/);assert.deepEqual(h.network,[origin+'/index.html',origin+'/assets/ort-RUNTIM12.wasm',origin+'/assets/ort-MISSIN12.wasm']);
});
test('PDF update caches changed shell code and reuses verified optional worker offline',async()=>{
 const connection=connectionDatabase(true),caches=storage();
 const worker={...pinned('./assets/pdf.worker.min-WORKER12.mjs','WORKER'),roles:['pdf']};
 const oldFiles=[pinned('./index.html','OLD INDEX'),{...pinned('./assets/pdf-engine-OLDabc12.js','OLD PDF'),roles:['pdf']},worker];
 const old=await harness(url=>String(url).endsWith('index.html')?'OLD INDEX':String(url).includes('pdf-engine')?'OLD PDF':'WORKER',{files:oldFiles,caches,connection,build:previous});
 await install(old);assert.equal((await prepareRole(old,'pdf')).status,'prepared');
 const nextFiles=[pinned('./index.html','NEW INDEX'),pinned('./assets/pdf-engine-NEWabc12.js','NEW PDF'),worker];
 const next=await harness(url=>String(url).endsWith('index.html')?'NEW INDEX':'NEW PDF',{files:nextFiles,caches,connection,build:current});
 await install(next);assert.ok(next.network.some(url=>url.endsWith('pdf-engine-NEWabc12.js')));
 connection.set(false);next.network.length=0;
 assert.equal((await prepareRole(next,'pdf','tab-a',false)).status,'prepared');
 assert.equal(await(await next.request('/assets/pdf-engine-NEWabc12.js')).text(),'NEW PDF');
 assert.equal(await(await next.request('/assets/pdf.worker.min-WORKER12.mjs')).text(),'WORKER');
 assert.deepEqual(next.network,[]);
 const changed={...pinned('./assets/pdf.worker.min-NEWwork1.mjs','NEW WORKER'),roles:['pdf']};
 const newer=await harness('unused',{files:[changed],caches,connection,build:'3333333333333333'});
 assert.match((await prepareRole(newer,'pdf','tab-a',false)).error,/not prepared/i);assert.deepEqual(newer.network,[]);
});
test('old shared-aware lazy modules remain available after a new build removes them',async()=>{const old=await harness('OLD',{files:[pinned('./assets/reader-OLDabc12.js','OLD')]});await install(old);const next=await harness('NEW',{caches:old.caches,build:'3333333333333333'});await install(next);next.network.length=0;assert.equal(await (await next.request('/assets/reader-OLDabc12.js')).text(),'OLD');assert.deepEqual(next.network,[]);});

test('shared entries are rehashed on install and corrupt bytes require an explicit verified fetch',async()=>{const first=await harness();await install(first);const pool=first.caches.entries.get('babelshelf-product-assets-v1'),key=[...pool.keys()][0];pool.set(key,new Response('BAD'));const next=await harness('NEW',{caches:first.caches,build:'3333333333333333'});await install(next);assert.equal(next.network.length,1);assert.equal(await (await next.request('/assets/main-NEWabc12.js')).text(),'NEW');assert.equal((await next.request('/.babelshelf-app-manifest-v1')).status,503);assert.equal((await next.request('/.babelshelf-app-assets/'+key.split('/').at(-1))).status,503);});
test('failed manifest publication leaves old generations intact and verified pool bytes reusable',async()=>{const shared=storage(),old=await harness('OLD',{caches:shared,files:[pinned('./index.html','OLD')]});await install(old);const open=shared.open;let fail=true;shared.open=async name=>{const cache=await open(name);return {...cache,put:async(url,response)=>{if(fail&&name==='babelshelf-product-3333333333333333'&&String(url).endsWith('.babelshelf-app-manifest-v1')){fail=false;throw Error('QuotaExceededError');}return cache.put(url,response);}};};const next=await harness('NEW',{caches:shared,build:'3333333333333333'});await assert.rejects(install(next),/Quota/);assert.equal(await (await old.request('/','navigate')).text(),'OLD');assert.equal(shared.entries.get('babelshelf-product-3333333333333333').has(origin+'/.babelshelf-app-manifest-v1'),false);const retry=await harness('NEW',{caches:shared,build:'4444444444444444'});await install(retry);assert.equal(retry.network.length,0);assert.equal(await (await retry.request('/assets/main-NEWabc12.js')).text(),'NEW');});
test('shared lookup respects deployment scope and rejects malformed historical metadata',async()=>{const files=[pinned('./index.html','INDEX'),pinned('./assets/main-SHARED12.js','BINARY')],body=url=>String(url).endsWith('index.html')?'INDEX':'BINARY',nested=await harness(body,{files,scope:origin+'/nested/'});await install(nested);assert.equal(await (await nested.request('/nested/','navigate')).text(),'INDEX');assert.equal(await (await nested.request('/nested/assets/main-SHARED12.js')).text(),'BINARY');assert.equal((await nested.request('/assets/main-SHARED12.js')).status,503);const invalid={schema:1,build:previous,assets:[{path:'./assets/foreign-FOREIGN1.js',bytes:3,sha256:['0'.repeat(64)]}]};await nested.put('babelshelf-product-'+previous,'/nested/.babelshelf-app-manifest-v1',JSON.stringify(invalid));assert.equal((await nested.request('/nested/assets/foreign-FOREIGN1.js')).status,503);});
test('installation refuses silently lost shell, shared and manifest writes without damaging the old app',async()=>{
 for(const target of ['shell','shared','manifest']){
  const caches=storage(),files=[pinned('./index.html','INDEX'),pinned('./assets/main-NEWabc12.js','NEW')],body=url=>String(url).endsWith('index.html')?'INDEX':'NEW';
  const old=await harness('OLD',{caches,files:[pinned('./index.html','OLD')]});await install(old);
  const open=caches.open;caches.open=async name=>{const cache=await open(name);return {...cache,put:async(key,response)=>{const path=String(key),drop=target==='shell'?name==='babelshelf-product-3333333333333333'&&path.endsWith('/index.html'):target==='shared'?name==='babelshelf-product-assets-v1':name==='babelshelf-product-3333333333333333'&&path.endsWith('.babelshelf-app-manifest-v1');if(!drop)return cache.put(key,response);}};};
  const next=await harness(body,{caches,files,build:'3333333333333333'});await assert.rejects(install(next),{name:'CacheReadbackError',message:'App asset storage verification failed'},target);
  assert.equal(next.installMessages.at(-1).errorName,'CacheReadbackError',target);
  assert.equal(await(await old.request('/','navigate')).text(),'OLD');
 }
});

test('redirected cached navigation returns verified bytes without redirect metadata or a network retry',async()=>{
 const h=await harness();
 const original=new Response('Verified shell',{headers:{'Content-Type':'text/html','Content-Encoding':'gzip','Content-Length':'999'}});
 Object.defineProperty(original,'redirected',{value:true});
 const open=h.caches.open;h.caches.open=async name=>{const cache=await open(name);return {...cache,match:async url=>url===origin+'/index.html'?original:cache.match(url)};};
 const result=await h.request('/','navigate');
 assert.equal(result.redirected,false);assert.equal(await result.text(),'Verified shell');
 assert.equal(result.headers.get('content-type'),'text/html');assert.equal(result.headers.get('content-encoding'),null);assert.equal(result.headers.get('content-length'),null);assert.deepEqual(h.network,[]);
});

test('cache read rejection returns a local failure response and the same cache can recover without network acquisition',async()=>{
 const caches=storage(),originalOpen=caches.open;let failed=true;
 caches.open=async name=>{if(failed)throw Error('read unavailable');return originalOpen(name);};
 const h=await harness('NEW',{caches});
 const result=await h.request('/','navigate');assert.equal(result.status,503);assert.match(await result.text(),/<h1>Repair app<\/h1>/);
 assert.equal((await h.request('/assets/main-NEWabc12.js')).status,503);assert.deepEqual(h.network,[]);
 failed=false;await h.put('babelshelf-product-'+current,'/index.html','Retained shell');
 assert.equal(await(await h.request('/','navigate')).text(),'Retained shell');assert.deepEqual(h.network,[]);
});

function allowHF(h,url,{client='tab-a',range='',sourceOrigin=origin}={}){let reply;h.handlers.message({source:{id:client,url:sourceOrigin+'/',type:'window'},data:{type:'allow-huggingface-request',url,range},ports:[{postMessage(value){reply=value;}}]});return reply?.allowed;}

test('Offline blocks pinned downloads and pre-issued HF grants across tabs while retaining the local shell',async()=>{
 const connection=connectionDatabase(true),h=await harness('NEW',{connection}),url='https://huggingface.co/api/models/owner/model?blobs=true';
 await h.put('babelshelf-product-'+current,'/index.html','Retained local app');
 assert.equal(allowHF(h,url),true);connection.set(false);
 assert.equal((await h.request('https://assets.example/model','cors','GET','another-tab')).status,503);
 assert.equal((await h.request(url,'cors','GET','tab-a')).status,503);
 assert.equal(await(await h.request('/','navigate')).text(),'Retained local app');assert.deepEqual(h.network,[]);
 const restarted=await harness('NEW',{connection});assert.equal((await restarted.request('https://assets.example/model')).status,503);
 connection.set(true);assert.equal((await restarted.request('https://assets.example/model')).status,200);
 assert.equal((await restarted.request('https://unapproved.example/model')).status,503);
});

test('confirmed Offline cancels a response body already downloading in another tab and revokes unused grants',async()=>{
 const connection=connectionDatabase(true);let aborted=false;
 const h=await harness('NEW',{connection,fetcher:async(request,{signal})=>new Response(new ReadableStream({start(controller){signal.addEventListener('abort',()=>{aborted=true;controller.error(Error('Offline'));},{once:true});}}))});
 const reader=(await h.request('https://assets.example/model','cors','GET','another-tab')).body.getReader(),pending=reader.read();
 const rejected=assert.rejects(pending,/Offline/),url='https://huggingface.co/api/models/owner/model?blobs=true';assert.equal(allowHF(h,url),true);
 connection.set(false);let work,reply;
 h.handlers.message({source:{id:'tab-a',type:'window',url:origin+'/'},data:{type:'network-offline'},ports:[{postMessage(value){reply=value;}}],waitUntil:value=>work=value});
 await work;await rejected;assert.equal(reply.offline,true);assert.equal(aborted,true);
 connection.set(true);assert.equal((await h.request(url,'cors','GET','tab-a')).status,503);
});

test('late external response cannot be delivered after Offline even if fetch ignores abort',async()=>{
 const connection=connectionDatabase(true);let finish,started;
 const pendingFetch=new Promise(resolve=>{started=resolve;});
 const h=await harness('unused',{connection,fetcher:()=>{started();return new Promise(resolve=>{finish=resolve;});}});
 const response=h.request('https://assets.example/model','cors','GET','tab-a');await pendingFetch;
 connection.set(false);let work,reply;
 h.handlers.message({source:{id:'tab-a',type:'window',url:origin+'/'},data:{type:'network-offline'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:value=>work=value});
 await work;assert.equal(reply.offline,true);finish(new Response('late data'));
 assert.equal((await response).status,503);
});

test('a pending external body read cannot release a late chunk after Offline',async()=>{
 const connection=connectionDatabase(true);let release,started;
 const reading=new Promise(resolve=>{started=resolve;}),gate=new Promise(resolve=>{release=resolve;});
 const h=await harness('unused',{connection,fetcher:async()=>new Response(new ReadableStream({async pull(controller){started();await gate;controller.enqueue(new TextEncoder().encode('late'));controller.close();}}))});
 const reader=(await h.request('https://assets.example/model','cors','GET','tab-a')).body.getReader(),pending=reader.read();
 await reading;connection.set(false);let work;
 h.handlers.message({source:{id:'tab-a',type:'window',url:origin+'/'},data:{type:'network-offline'},ports:[{postMessage(){}}],waitUntil:value=>work=value});await work;
 const rejected=assert.rejects(pending,/offline/i);release();await rejected;
});

test('explicit shell update fetches only pinned same-origin assets while app network access is Offline',async()=>{
 const connection=connectionDatabase(false),h=await harness('NEW',{connection});
 h.self.registration.active={};
 await h.put('babelshelf-product-'+previous,'/index.html','OLD');
 await install(h);assert.equal(h.network.length,1);assert.deepEqual(h.network,[origin+'/assets/main-NEWabc12.js']);
 assert.equal(await(await (await h.caches.open('babelshelf-product-'+previous)).match(origin+'/index.html')).text(),'OLD');
 assert.equal(await(await (await h.caches.open('babelshelf-product-'+current)).match(origin+'/.babelshelf-app-manifest-v1')).json().then(value=>value.build),current);
});
test('switching Offline during an explicit shell install does not abort the remaining pinned assets',async()=>{
 const connection=connectionDatabase(true),files=[pinned('./index.html','NEW'),pinned('./assets/main-NEWabc12.js','NEW')];
 const h=await harness('NEW',{connection,files,fetcher:async()=>{connection.set(false);return new Response('NEW');}});
 await install(h);assert.equal(h.network.length,2);assert.equal((await h.request('https://assets.example/model')).status,503);
});
test('explicit first shell preparation can install while Offline is already selected',async()=>{
 const connection=connectionDatabase(false),h=await harness('NEW',{connection});
 await install(h);assert.deepEqual(h.network,[origin+'/assets/main-NEWabc12.js']);
});
test('shell installation refuses a manifest asset source outside its same-origin scope',async()=>{
 const h=await harness('NEW',{files:[{...pinned('./index.html','NEW'),downloadPath:'https://evil.example/shell.bin'}]});
 await assert.rejects(install(h),/outside scope/);assert.deepEqual(h.network,[]);
});
test('explicit HF access is one-use, exact URL/range and scoped to its initiating tab',async()=>{
 const h=await harness(),url='https://huggingface.co/api/models/owner/model?blobs=true';
 assert.equal((await h.request(url,'cors','GET','tab-a')).status,503);assert.equal(allowHF(h,url),true);
 assert.equal((await h.request(url,'cors','GET','tab-b')).status,503);assert.equal((await h.request(url,'cors','GET','tab-a')).status,200);assert.equal((await h.request(url,'cors','GET','tab-a')).status,503);
 const weights='https://huggingface.co/owner/model/resolve/'+'a'.repeat(40)+'/model.gguf?download=true';
 assert.equal(allowHF(h,weights,{range:'bytes=0-16777215'}),true);assert.equal((await h.request(weights,'cors','GET','tab-a')).status,503);assert.equal((await h.request(weights,'cors','GET','tab-a','bytes=0-16777215')).status,200);assert.equal((await h.request(weights,'cors','GET','tab-a','bytes=0-16777215')).status,503);
 const secondRange='bytes=16777216-33554431';assert.equal(allowHF(h,weights,{range:secondRange}),true);assert.equal((await h.request(weights,'cors','GET','tab-a',secondRange)).status,200);assert.equal((await h.request(weights,'cors','GET','tab-a',secondRange)).status,503);
 assert.deepEqual(h.network,[url,weights,weights]);
});
test('HF grants expire and cannot authorize mutable revisions, other endpoints, origins or invalid/oversized ranges',async()=>{
 let now=100;const h=await harness('NEW',{now:()=>now}),url='https://huggingface.co/api/models/owner/model?blobs=true';
 assert.equal(allowHF(h,url),true);now+=30001;assert.equal((await h.request(url,'cors','GET','tab-a')).status,503);
 for(const bad of ['https://huggingface.co/api/whoami','https://example.com/api/models/owner/model?blobs=true','https://huggingface.co/owner/model/resolve/main/model.gguf?download=true',url+'&private=data'])assert.equal(allowHF(h,bad),false);
 assert.equal(allowHF(h,url,{sourceOrigin:'https://other.example'}),false);
 const weights='https://huggingface.co/owner/model/resolve/'+'a'.repeat(40)+'/model.gguf?download=true';
 for(const range of ['bytes=0-16777216','bytes=33554432-16777216','bytes=-1-10','bytes=0-1x','bytes=9007199254740992-9007199254741000'])assert.equal(allowHF(h,weights,{range}),false,range);
 assert.deepEqual(h.network,[]);
});
test('the GGUF downloader range size matches the service-worker exact-request grant ceiling',async()=>{
 const h=await harness(),weights='https://huggingface.co/owner/model/resolve/'+'a'.repeat(40)+'/model.gguf?download=true';
 assert.equal(MODEL_RANGE_BYTES,16*1024*1024);
 assert.equal(allowHF(h,weights,{range:`bytes=0-${MODEL_RANGE_BYTES-1}`}),true);
 assert.equal(allowHF(h,weights,{range:`bytes=${MODEL_RANGE_BYTES}-${2*MODEL_RANGE_BYTES-1}`}),true);
 assert.equal(allowHF(h,weights,{range:`bytes=0-${MODEL_RANGE_BYTES}`}),false);
});

test('a torn Q4 transfer resumes on approved boundaries through the last short range',async()=>{
 const h=await harness(),weights='https://huggingface.co/owner/model/resolve/'+'a'.repeat(40)+'/model.gguf?download=true';
 const size=1049615680,committed=47*MODEL_RANGE_BYTES,torn=committed+1024;
 assert.equal(pinnedResumeOffset(torn,size,false),0);
 const offset=pinnedResumeOffset(torn,size,true);
 assert.equal(offset,committed);
 assert.throws(()=>[...modelRanges(size,torn)],/Invalid model range/);
 let next=offset;
 for(const {start,end,expected,request,range} of modelRanges(size,offset)){
  assert.equal(start,next);
  assert.equal(expected,Math.min(size-next,MODEL_RANGE_BYTES));
  assert.equal(end,start+expected-1);
  assert.equal(request,`bytes=${start}-${end}`);
  assert.equal(range,`bytes ${start}-${end}/${size}`);
  assert.equal(allowHF(h,weights,{range:request}),true);
  next=end+1;
 }
 assert.equal(next,size);
});

test('controlled feedback forwards only the configured JSON POST while Online',async()=>{
 const endpoint='https://feedback.example/v1/feedback',connection=connectionDatabase(true);
 const h=await harness('accepted',{feedbackEndpoint:endpoint,connection});
 async function post(url,overrides={}){
  const request=new Request(url,{method:'POST',credentials:'omit',redirect:'error',headers:{'content-type':'application/json'},body:'{}',...overrides});
  let response;
  h.handlers.fetch({request,respondWith:value=>{response=value;}});
  return await response;
 }
 assert.equal(await(await post(endpoint)).text(),'accepted');
 for(const [url,change] of [[endpoint+'/other',{}],[endpoint,{credentials:'include'}],[endpoint,{redirect:'follow'}],[endpoint,{headers:{'content-type':'text/plain'}}]]){
  const blocked=await post(url,change);
  assert.equal(blocked.status,405);
  assert.equal(blocked.headers.get('X-BabelShelf-Failure'),'method');
  assert.equal(blocked.headers.get('Cache-Control'),'no-store');
 }
 connection.set(false);
 assert.equal((await post(endpoint)).status,503);
 assert.deepEqual(h.network,[endpoint]);
});

test('a local-only miss reports the pinned size for just the selected runtime, without acquiring any asset',async()=>{
 const file=(name,body,role)=>({...pinned('./assets/'+name,body),roles:[role]});
 const h=await harness('unused',{files:[
  file('decision.js','worker','decision'),file('ort.wasm','1234567','decision'),file('speech.wasm','unrelated','speech')
 ]});
 const miss=await prepareRole(h,'decision','tab-a',false);
 assert.equal(miss.code,'runtime-not-prepared');
 assert.equal(miss.totalBytes,13);
 assert.equal(miss.downloadedBytes,0);
 assert.equal(h.network.length,0);
});

test('Decision update budgets just the changed worker and never fetches it until preparation',async()=>{
 const file=(name,body)=>({...pinned('./assets/'+name,body),roles:['decision']});
 const script=file('decision-worker-NEWabc12.js','NEW');
 const library=file('ort-jsep-SHARED01.mjs','LIB'),wasm=file('ort-jsep-SHARED02.wasm','BINARY');
 const caches=storage(),connection=connectionDatabase();
 const old=await harness(url=>url.endsWith('.wasm')?'BINARY':url.endsWith('.mjs')?'LIB':'OLD',{caches,connection,build:previous,files:[file('decision-worker-OLDabc12.js','OLD'),library,wasm]});
 await install(old);assert.equal((await prepareRole(old,'decision')).status,'prepared');
 const h=await harness('NEW',{caches,connection,build:current,files:[script,library,wasm]});
 connection.set(false);await install(h);
 const check=()=>prepareRole(h,'decision','tab-a',false);
 const miss=await check();
 assert.equal(miss.code,'runtime-not-prepared');
 assert.equal(miss.totalBytes,12);assert.equal(miss.missingBytes,3);assert.equal(miss.downloadedBytes,0);
 assert.deepEqual(h.network,[]);
 const pool=caches.entries.get('babelshelf-product-assets-v1'),key=origin+'/.babelshelf-app-assets/'+wasm.sha256;
 pool.set(key,new Response('BROKEN'));
 assert.equal((await check()).missingBytes,9,'a wrong digest cannot reduce the estimate');
 pool.set(key,new Response('BINARY'));
 connection.set(true);
 const prepared=await prepareRole(h,'decision');
 assert.equal(prepared.status,'prepared');assert.equal(prepared.downloadedBytes,3);assert.equal(prepared.bytes,12);
 connection.set(false);
 assert.equal((await check()).status,'prepared');
 assert.deepEqual(h.network,[origin+'/assets/decision-worker-NEWabc12.js']);
});

test('runtime verification honors a build-local shell worker when shared storage fell back under quota',async()=>{
 const file={...pinned('./assets/lfm3-text-worker-QUOTA001.js','WORKER'),roles:['text-lfm3'],shell:true};
 const h=await harness('unexpected',{files:[file]});
 const direct=await h.caches.open('babelshelf-product-'+current);
 await direct.put(origin+file.path.slice(1),new Response('WORKER'));
 const checked=await prepareRole(h,'text-lfm3','tab-a',false);
 assert.equal(checked.status,'prepared');assert.equal(checked.downloadedBytes,0);
 await direct.put(origin+file.path.slice(1),new Response('BROKEN'));
 assert.equal((await prepareRole(h,'text-lfm3','tab-a',false)).missingBytes,file.bytes);
 assert.deepEqual(h.network,[]);
});
