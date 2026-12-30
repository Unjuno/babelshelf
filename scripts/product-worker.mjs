// Generated offline app worker; model/data stores are outside this module.
import {MODEL_RANGE_BYTES} from '../design/prototype/src/model-transfer.ts';
import {readAppNetworkAccess} from '../dist/connection-policy.js';
import {recoveryDocument,recoveryCSP} from './product-recovery.mjs';
export const requiresOfflineInstall=file=>file.shell===true||!Array.isArray(file.roles)||file.roles.length===0;
export function productWorker({build,files,remote,feedbackEndpoint=""}){return `const BUILD=${JSON.stringify(build)},CACHE='babelshelf-product-'+BUILD,FILES=${JSON.stringify(files)},REMOTE=${JSON.stringify(remote)};
const MODEL_RANGE_BYTES=${MODEL_RANGE_BYTES};
const FEEDBACK=${JSON.stringify(feedbackEndpoint)};
const readAppNetworkAccess=${readAppNetworkAccess.toString()};
const RECOVERY_DOCUMENT=${JSON.stringify(recoveryDocument)},RECOVERY_CSP=${JSON.stringify(recoveryCSP)};
`+String.raw`
const SHARED='babelshelf-product-assets-v1',META='./.babelshelf-app-manifest-v1',INSTALL_FILES=FILES.filter(${requiresOfflineInstall.toString()});
const hfGrants=new Map(),productAssetJobs=new Map(),activePartRefs=new Map();let shellRepair=null;
const networkRequests=new Set();let networkEpoch=0;
async function notifyInstallClients(detail){
 try{
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients)if(client.url.startsWith(self.registration.scope))try{client.postMessage(detail);}catch{}
 }catch{}
}
async function reportInstallFailure(stage,index,status,error){
 const errorName=typeof error?.name==='string'&&/^[A-Za-z][A-Za-z0-9]{0,31}$/.test(error.name)?error.name:'Error';const detail={type:'app-update-install-failed',build:BUILD,stage,index,errorName,...(Number.isInteger(status)&&status>=100&&status<=599?{status}:{})};
 await notifyInstallClients(detail);
}
const disabledNetwork=()=>new Response('App is offline',{status:503,headers:{'Content-Type':'text/plain','Cache-Control':'no-store','X-BabelShelf-Failure':'offline'}});
const failedNetwork=()=>new Response('Network request failed',{status:503,headers:{'Content-Type':'text/plain','Cache-Control':'no-store','X-BabelShelf-Failure':'network'}});
function productAssetFailureCode(error){const message=error instanceof Error?error.message:'',name=error&&typeof error==='object'&&typeof error.name==='string'?error.name:'',code=error&&typeof error==='object'&&typeof error.code==='string'?error.code:'';if(code==='runtime-network-error')return code;if(message==='Stopped')return 'stopped';if(message==='Runtime not prepared · switch Online to prepare')return 'runtime-not-prepared';if(message==='Downloads are off')return 'downloads-off';if(message==='App runtime HTTP request failed')return 'runtime-http-error';if(message==='App asset verification failed')return 'runtime-integrity-error';if(message==='App asset storage verification failed'||name==='QuotaExceededError')return 'runtime-storage-error';return 'runtime-setup-error';}
function isolatedResponse(response){
 const headers=new Headers(response.headers);
 headers.set('Cross-Origin-Opener-Policy','same-origin');
 headers.set('Cross-Origin-Embedder-Policy','require-corp');
 headers.delete('Content-Encoding');headers.delete('Content-Length');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
async function externalRequest(event,feedback=false){
 const approved=feedback||REMOTE.includes(event.request.url)||consumeHF(event),epoch=networkEpoch;
 if(!approved||!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB)||epoch!==networkEpoch)return disabledNetwork();
 const controller=new AbortController(),request=event.request,abort=()=>controller.abort();
 networkRequests.add(controller);request.signal?.addEventListener('abort',abort,{once:true});
 const cleanup=()=>{networkRequests.delete(controller);request.signal?.removeEventListener('abort',abort);};
 try{
  if(request.signal?.aborted)controller.abort();
  const response=await fetch(request,{signal:controller.signal});
  if(controller.signal.aborted||epoch!==networkEpoch){cleanup();void response.body?.cancel().catch(()=>{});return disabledNetwork();}
  if(!response.body){cleanup();if(!response.headers.has('X-BabelShelf-Failure')||response.status===0)return response;const headers=new Headers(response.headers);headers.delete('X-BabelShelf-Failure');return new Response(null,{status:response.status,statusText:response.statusText,headers});}
  const reader=response.body.getReader();
  const stream=new ReadableStream({
   async pull(target){try{const value=await reader.read();if(controller.signal.aborted||epoch!==networkEpoch)throw Error('App is offline');if(value.done){cleanup();target.close();}else target.enqueue(value.value);}catch(error){cleanup();void reader.cancel(error).catch(()=>{});target.error(error);}},
   cancel(reason){cleanup();controller.abort();return reader.cancel(reason);}
  });
  const headers=new Headers(response.headers);headers.delete('Content-Encoding');headers.delete('Content-Length');headers.delete('X-BabelShelf-Failure');
  return new Response(stream,{status:response.status,statusText:response.statusText,headers});
 }catch{cleanup();return controller.signal.aborted||epoch!==networkEpoch?disabledNetwork():failedNetwork();}
}
function hfRequestAllowed(raw,range){
 if(raw.length>1024||range.length>32)return false;
 try{const url=new URL(raw);if(url.href!==raw||url.origin!=='https://huggingface.co'||url.username||url.password||url.hash)return false;
  const repo='[A-Za-z0-9][A-Za-z0-9._-]{0,63}/[A-Za-z0-9][A-Za-z0-9._-]{0,95}';
  if(new RegExp('^/api/models/'+repo+'$').test(url.pathname))return url.search==='?blobs=true'&&range==='';
  if(!new RegExp('^/'+repo+'/resolve/[a-f0-9]{40}/(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]+$').test(url.pathname))return false;
  if(url.pathname.endsWith('/config.json'))return url.search===''&&range==='';
  const match=/^bytes=(\d+)-(\d+)$/.exec(range),start=match?Number(match[1]):NaN,end=match?Number(match[2]):NaN;
  const boundedRange=range===''||!!match&&Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>=0&&end>=start&&end-start+1<=MODEL_RANGE_BYTES;
  return url.pathname.toLowerCase().endsWith('.gguf')&&url.search==='?download=true'&&boundedRange;
 }catch{return false;}
}
function hfKey(client,url,range){return JSON.stringify([client,url,range]);}
function consumeHF(event){const request=event.request,key=hfKey(event.clientId,request.url,request.headers?.get('Range')??''),expires=hfGrants.get(key);hfGrants.delete(key);return typeof expires==='number'&&expires>Date.now()&&request.credentials==='omit';}
const absolute=path=>new URL(path,self.registration.scope).href;
// Fetch the transport path, but only expose and cache the canonical app path.
function fetchAppAsset(file,signal){
 const source=new URL(file.downloadPath??file.path,self.registration.scope);
 if(source.origin!==self.location.origin||!source.href.startsWith(self.registration.scope))throw Error('App asset outside scope');
 return fetch(source.href,{cache:'no-store',credentials:'same-origin',signal});
}
function verifiedShellResponse(file,response){
 if(file.path!=='./index.html'||!file.downloadPath)return response;
 const headers=new Headers(response.headers);
 headers.set('Content-Type','text/html; charset=utf-8');
 headers.delete('Content-Encoding');headers.delete('Content-Length');
 return new Response(response.body,{status:200,headers});
}
const immutable=path=>/^\.\/assets\/[^/]+-[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+$/.test(path);
const poolKey=file=>absolute('./.babelshelf-app-assets/'+file.sha256);
async function readVerifiedBytes(response,file,onBytes){
 if(!response?.ok)return null;
 let copy=response.clone();
 if(onBytes&&copy.body){let read=0;const reader=copy.body.getReader();copy=new Response(new ReadableStream({async pull(target){try{const part=await reader.read();if(part.done){target.close();return;}read+=part.value.byteLength;onBytes(read);target.enqueue(part.value);}catch(error){target.error(error);}},cancel(reason){return reader.cancel(reason);}}));}
 const bytes=await copy.arrayBuffer(),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 return bytes.byteLength===file.bytes&&digest===file.sha256?bytes:null;
}
async function verified(response,file,onBytes){return !!(await readVerifiedBytes(response,file,onBytes));}
async function deleteUnusedParts(pool,parts){
 for(const part of parts??[]){const key=poolKey(part);if(!(activePartRefs.get(key)>0))await pool.delete(key);}
}
async function putChecked(cache,key,response,matches){
 // A rejected write can still leave an exact copy from another installer.
 try{await cache.put(key,response);}catch(error){
  if(await matches(await cache.match(key)))return;
  throw error;
 }
 if(!await matches(await cache.match(key))){
  throw Object.assign(Error('App asset storage verification failed'),{name:'CacheReadbackError'});
 }
}
function putVerified(cache,key,response,file){
 return putChecked(cache,key,response,saved=>verified(saved,file));
}
function putManifest(cache,key,manifest){
 const response=new Response(manifest,{headers:{'Content-Type':'application/json'}});
 return putChecked(cache,key,response,async saved=>saved?.ok&&await saved.text()===manifest);
}
async function historicalManifest(cache,name){
 try{const response=await cache.match(absolute(META));if(!response)return null;const value=await response.json();
  if(value?.schema!==1||value.build!==name.slice('babelshelf-product-'.length)||!Array.isArray(value.assets)||value.assets.length>10000)return null;
  const paths=new Set();for(const file of value.assets){if(!file||typeof file.path!=='string'||!immutable(file.path)||paths.has(file.path)||!Number.isSafeInteger(file.bytes)||file.bytes<0||typeof file.sha256!=='string'||! /^[a-f0-9]{64}$/.test(file.sha256))return null;paths.add(file.path);}return value.assets;
 }catch{return null;}
}
// Reuse only same-path historical bytes that match this build's exact size and
// digest. This avoids duplicate Cache Storage writes under quota pressure.
async function historicalAsset(file){
 if(file?.path==='./index.html')return null;
 for(const name of (await caches.keys()).reverse()){
  if(name===CACHE||! /^babelshelf-product-[a-f0-9]{16}$/.test(name))continue;
  const saved=await(await caches.open(name)).match(absolute(file.path));
  if(await verified(saved,file))return saved;
 }
 return null;
}
async function cachedAppAsset(file,cache,pool){
 const direct=await cache.match(absolute(file.path));if(await verified(direct,file))return direct;
 if(immutable(file.path)&&pool){const shared=await pool.match(poolKey(file));if(await verified(shared,file))return shared;}
 return historicalAsset(file);
}
async function historicalShell(file){
 if(file?.path!=='./index.html')return null;
 for(const name of (await caches.keys()).reverse()){
  if(name===CACHE||! /^babelshelf-product-[a-f0-9]{16}$/.test(name))continue;
  const saved=await(await caches.open(name)).match(absolute(file.path));
  if(await verified(saved,file))return saved;
 }
 return null;
}
function recoveryResponse(){return new Response(RECOVERY_DOCUMENT,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':RECOVERY_CSP,'X-Content-Type-Options':'nosniff'}});}
async function verifyAppShell(){
 const names=await caches.keys();if(!names.includes(CACHE))return {status:'missing',indexResponse:null};
 const cache=await caches.open(CACHE),pool=names.includes(SHARED)?await caches.open(SHARED):null;
 let indexResponse=null;
 for(const file of INSTALL_FILES){
  const found=await cachedAppAsset(file,cache,pool);
  if(found){if(file.path==='./index.html')indexResponse=found;continue;}
  if(file.path==='./index.html'){const old=await historicalShell(file);if(old){indexResponse=old;continue;}}
  return {status:'missing',indexResponse:null};
 }
 return {status:'ready',indexResponse};
}
async function appShellStatus(){return (await verifyAppShell()).status;}
async function predecessorUnavailable(){
 // A legacy error document has no activation button. Inspect its known cache
 // contract after this installation succeeds, and activate only when that
 // predecessor demonstrably lacks its shell. Never navigate/reload clients.
 const active=self.registration.active;if(!active?.postMessage)return false;
 try{
  const build=await new Promise(resolve=>{
   const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null);},2000);
   channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.build);};
   active.postMessage('build',[channel.port2]);
  });
  if(typeof build!=='string'||! /^[a-f0-9]{16}$/.test(build)||build===BUILD)return false;
  const name='babelshelf-product-'+build,names=await caches.keys();if(!names.includes(name))return true;
  const cache=await caches.open(name),shell=await cache.match(absolute('./index.html'));if(!shell?.ok)return true;
  const assets=await historicalManifest(cache,name);if(!assets)return false;
  const pool=names.includes(SHARED)?await caches.open(SHARED):null;
  for(const file of assets)if(!await cachedAppAsset(file,cache,pool))return true;
 }catch{/* An unrecognized predecessor remains on the ordinary update path. */}
 return false;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Installation is only started by explicit app preparation/update. It may
 // fetch the build-pinned, same-origin shell even while user data/model
 // network access is Offline; all cross-origin requests remain gated below.
 let stage='open-build-cache',index=-1,status;
 try{
  const cache=await caches.open(CACHE);stage='open-shared-cache';const pool=await caches.open(SHARED),assets=[];
  if(!self.registration.active)await notifyInstallClients({type:'app-install-caches',build:BUILD});
  for(index=0;index<INSTALL_FILES.length;index++){
   const file=INSTALL_FILES[index];status=undefined;
   if(immutable(file.path)){const saved=await pool.match(poolKey(file));if(saved&&await verified(saved,file)){assets.push(file);continue;}}
   if(await historicalAsset(file)){if(immutable(file.path))assets.push(file);continue;}
   const controller=new AbortController();networkRequests.add(controller);
   try{
    stage='fetch-asset';
    const received=await fetchAppAsset(file,controller.signal);status=received.status;
    if(!received.ok){stage='http-response';throw Error('App asset missing');}
    stage='verify-response';if(!await verified(received,file))throw Error('App asset verification failed');
    if(controller.signal.aborted)throw Error('App preparation was cancelled');
    const response=verifiedShellResponse(file,received);
    stage='store-asset';const shared=immutable(file.path),store=shared?pool:cache,key=shared?poolKey(file):absolute(file.path),retryResponse=response.clone();
    try{await putVerified(store,key,response,file);}catch(error){
     if(error?.name!=='QuotaExceededError')throw error;
     if(shared)await putVerified(cache,absolute(file.path),retryResponse,file);
     else throw error;
    }
    stage='asset-stored';
   }finally{networkRequests.delete(controller);}
   if(immutable(file.path))assets.push(file);
  }
  // Publish references only after all shell/shared responses verify. Older caches
  // and failed-install pool entries remain intact; no implicit pruning occurs.
  stage='write-manifest';const manifest=JSON.stringify({schema:1,build:BUILD,assets,optional:FILES.length-assets.length});
  await putManifest(cache,absolute(META),manifest);stage='manifest-stored';
  if(await predecessorUnavailable())await self.skipWaiting();
 }catch(error){await reportInstallFailure(stage,index,status,error);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method==='POST'&&FEEDBACK&&url.href===new URL(FEEDBACK,self.registration.scope).href&&request.credentials==='omit'&&request.redirect==='error'&&request.headers.get('content-type')==='application/json'){
  event.respondWith(externalRequest(event,true));return;
 }
 if(request.method!=='GET'){event.respondWith(new Response('Method unavailable',{status:405,headers:{'Cache-Control':'no-store','X-BabelShelf-Failure':'method'}}));return;}
 if(url.origin!==self.location.origin){event.respondWith(externalRequest(event));return;}
 // Keep the registration script reachable from a controlled page. Returning
 // without respondWith lets the browser fetch the current server copy; routing
 // this request through the app-shell cache would return the generic missing
 // asset response and strand direct update/recovery checks on older builds.
 if(url.origin===self.location.origin&&url.pathname===new URL(self.location.href).pathname)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),path=request.mode==='navigate'?'./index.html':'.'+url.pathname.slice(new URL(self.registration.scope).pathname.length-1);
  const missing=()=>request.mode==='navigate'?recoveryResponse():new Response('Local app asset missing. Prepare or update explicitly.',{status:503,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}});
  // build.json is generated beside sw.js after the worker template is built,
  // so it is not an ordinary cached asset. Serve the exact manifest captured
  // by this worker; otherwise a controlled page gets a false 503 for build
  // checks even though its shell and hashed assets are ready.
  if(path==='./build.json')return new Response(JSON.stringify({build:BUILD,files:FILES}),{status:200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
  if(path===META||path.startsWith('./.babelshelf-app-assets/'))return missing();
  // Serving HTML without its entry modules strands the user before React can
  // render StartupRecovery. Verify the small app shell, never model/runtime
  // assets, before serving a controlled navigation. This check is read-only.
  if(request.mode==='navigate'&&FILES.some(file=>file.path==='./index.html')){
   const shell=await verifyAppShell();
   if(shell.status!=='ready')return recoveryResponse();
   if(shell.indexResponse)return shell.indexResponse;
  }
  const current=FILES.find(file=>file.path===path),hit=await cache.match(absolute(path));
  if(hit&&(!current||await verified(hit,current)))return hit;
  if(path==='./index.html'&&current){const old=await historicalShell(current);if(old)return old;}
  if(immutable(path)){
   const pool=await caches.open(SHARED);
   if(current){const saved=await pool.match(poolKey(current));if(saved&&await verified(saved,current))return saved;}
   if(current&&path!=='./index.html'){const old=await historicalAsset(current);if(old)return old;}
   for(const name of (await caches.keys()).reverse()){
    if(name===CACHE||! /^babelshelf-product-[a-f0-9]{16}$/.test(name))continue;
    const previous=await caches.open(name),old=await previous.match(absolute(path));if(old&&(!current||await verified(old,current)))return old;
    const manifest=await historicalManifest(previous,name),file=manifest?.find(file=>file.path===path);
    if(file&&(!current||file.sha256===current.sha256&&file.bytes===current.bytes)){const saved=await pool.match(poolKey(file));if(saved&&await verified(saved,file))return saved;}
   }
  }else if(current&&path!=='./index.html'){const old=await historicalAsset(current);if(old)return old;}
  return missing();
 })().then(response=>{
  // Controlled navigation opts into isolation. Worker entry responses must
  // carry the same COEP, including assets in shared/previous caches whose
  // original server headers lack it. Rewrap verified bytes at delivery only;
  // do not download, rewrite stored assets or weaken the page's isolation.
  // Rewrapping also removes redirected-index metadata for manual navigation.
  return request.mode==='navigate'||request.destination==='worker'||request.destination==='sharedworker'?isolatedResponse(response):response;
 }).catch(()=>request.mode==='navigate'?isolatedResponse(recoveryResponse()):new Response('Local app unavailable. Reload to retry.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})));
});
self.addEventListener('message',event=>{
 if(event.data?.type==='repair-app-shell'||event.data?.type==='recover-app-shell'){
  const source=event.source,port=event.ports?.[0],operationId=event.data.operationId;
  let valid=false;try{valid=source?.type==='window'&&!!source.id&&new URL(source.url).origin===self.location.origin&&typeof operationId==='string'&&/^[A-Za-z0-9_-]{8,80}$/.test(operationId)&&(event.data.localOnly===undefined||typeof event.data.localOnly==='boolean');}catch{}
  if(!valid||shellRepair){port?.postMessage({status:'failed'});return;}
  const job={clientId:source.id,operationId,stopped:false,controller:null,epoch:networkEpoch};shellRepair=job;
  const check=()=>{if(job.stopped||job.epoch!==networkEpoch)throw Error('Stopped');};
  const work=(async()=>{
   const cache=await caches.open(CACHE),pool=await caches.open(SHARED),assets=[];
   for(const file of INSTALL_FILES){
    check();
    const direct=await cache.match(absolute(file.path));
    if(direct&&await verified(direct,file)){if(immutable(file.path))assets.push(file);continue;}
    const shared=immutable(file.path)?await pool.match(poolKey(file)):null;
    if(shared&&await verified(shared,file)){if(immutable(file.path))assets.push(file);continue;}
    if(await historicalAsset(file)){if(immutable(file.path))assets.push(file);continue;}
    if(event.data.localOnly===true)throw Error('Browser offline');
    // Explicit recovery can fetch the same app shell as installation without
    // changing the stored preference or permitting model downloads.
    if(event.data.type!=='recover-app-shell'&&!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB))throw Error('Downloads are off');
    check();
    const controller=new AbortController();job.controller=controller;networkRequests.add(controller);
    let response;
    try{
     const received=await fetchAppAsset(file,controller.signal);check();
     if(!await verified(received,file))throw Error('App asset verification failed');
     check();response=verifiedShellResponse(file,received);
    }finally{networkRequests.delete(controller);job.controller=null;}
    const store=direct||!immutable(file.path)?cache:pool,key=store===cache?absolute(file.path):poolKey(file);
    await putVerified(store,key,response,file);check();if(immutable(file.path))assets.push(file);
   }
   await putManifest(cache,absolute(META),JSON.stringify({schema:1,build:BUILD,assets,optional:FILES.length-assets.length}));check();return 'ready';
  })().catch(error=>error?.message==='Downloads are off'?'offline':error?.message==='Browser offline'?'disconnected':'failed').then(status=>{try{port?.postMessage({status});}catch{}}).finally(()=>{if(shellRepair===job)shellRepair=null;});
  event.waitUntil?.(work);return;
 }
 if(event.data?.type==='cancel-app-shell-repair'){
  const source=event.source,job=shellRepair;if(source?.type==='window'&&job?.clientId===source.id&&job.operationId===event.data.operationId){job.stopped=true;job.controller?.abort();}return;
 }
 if(event.data?.type==='check-app-shell'){
  const source=event.source,port=event.ports?.[0];
  let valid=false;try{valid=source?.type==='window'&&!!source.id&&new URL(source.url).origin===self.location.origin;}catch{}
  if(!valid){port?.postMessage({status:'unavailable'});return;}
  const work=appShellStatus().catch(()=> 'unavailable').then(status=>{try{port?.postMessage({status,build:BUILD});}catch{}});
  event.waitUntil?.(work);return;
 }
 if(event.data?.type==='prepare-product-assets'){
  const source=event.source,port=event.ports?.[0],role=event.data.role,operationId=event.data.operationId,acquire=event.data.acquire;
  const reply=value=>{try{port?.postMessage(value);}catch{}};
  let valid=false;try{valid=source?.type==='window'&&!!source.id&&new URL(source.url).origin===self.location.origin&&typeof role==='string'&&role.length<=64&&typeof operationId==='string'&&/^[A-Za-z0-9_-]{8,80}$/.test(operationId)&&typeof acquire==='boolean'&&!productAssetJobs.has(operationId);}catch{}
  const selected=valid?FILES.filter(file=>Array.isArray(file.roles)&&file.roles.includes(role)):[];
  if(!selected.length){reply({status:'failed',error:valid?'Runtime assets unavailable for this feature':'Invalid app asset request',code:valid?'runtime-assets-unavailable':'invalid-request'});return;}
  const job={clientId:source.id,stopped:false,controllers:new Set()};productAssetJobs.set(operationId,job);
  const work=(async()=>{
   const epoch=networkEpoch,totalBytes=selected.reduce((sum,file)=>sum+file.bytes,0);let bytes=0,downloadedBytes=0;
   // Restoring Offline can race a local check at startup. Only acquisition
   // depends on network permission. Explicit Stop still applies to both.
   const revoked=()=>acquire&&epoch!==networkEpoch;
   try{
   const pool=await caches.open(SHARED);
   for(let index=0;index<selected.length;index++){
    if(job.stopped)throw Error('Stopped');
    const file=selected[index],key=poolKey(file);
    // A shell worker may live in the build cache after a shared-cache quota
    // failure. Honor the same verified locations that serve the script.
    const saved=file.shell?null:await pool.match(key);
    let networkSource=false,networkRead=0;const onBytes=read=>{if(networkSource){downloadedBytes+=Math.max(0,read-networkRead);networkRead=read;}if(!job.stopped&&!revoked())reply({status:'progress',role,completed:index,total:selected.length,bytes:bytes+read,totalBytes});};
    const present=file.shell?await cachedAppAsset(file,await caches.open(CACHE),pool):saved&&await verified(saved,file,onBytes);
    if(present){if(acquire)await deleteUnusedParts(pool,file.parts);if(job.stopped||revoked())throw Error('Stopped');bytes+=file.bytes;reply({status:'progress',role,completed:index+1,total:selected.length,bytes,totalBytes});continue;}
    if(job.stopped||revoked())throw Error('Stopped');
    // Keep scanning locally after a miss. Later files can be much larger
    // than the first missing one, especially after a worker-only update.
    if(!acquire)continue;
    if(saved)await pool.delete(key);
    if(!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB)||revoked())throw Error('Downloads are off');
    let response,preverified=false;
    if(Array.isArray(file.parts)&&file.parts.length){
     const partBytes=file.parts.reduce((sum,part)=>sum+(Number.isSafeInteger(part?.bytes)&&part.bytes>0?part.bytes:0),0);if(partBytes!==file.bytes||file.parts.length>4096||file.parts.some(part=>typeof part.path!=='string'||!/^\.\/runtime-parts\/[a-f0-9]{64}-\d{4}\.bin$/.test(part.path)||!/^[a-f0-9]{64}$/.test(part.sha256)||!Number.isSafeInteger(part.bytes)||part.bytes<1))throw Error('App asset verification failed');
     const partKeys=file.parts.map(poolKey);
     for(const pk of partKeys)activePartRefs.set(pk,(activePartRefs.get(pk)??0)+1);
     const bodies=[];let assetBytes=0;
     try{
      for(const part of file.parts){
       if(job.stopped||revoked())throw Error('Stopped');
       const partKey=poolKey(part);let partResponse=await pool.match(partKey),partNetwork=false,partRead=0;
       const partProgress=read=>{if(partNetwork){downloadedBytes+=Math.max(0,read-partRead);partRead=read;}if(!job.stopped&&!revoked())reply({status:'progress',role,completed:index,total:selected.length,bytes:bytes+assetBytes+read,totalBytes});};
       let verifiedPartBytes=partResponse?await readVerifiedBytes(partResponse,part,partProgress):null;
       if(!verifiedPartBytes){
        await pool.delete(partKey);if(!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB)||revoked())throw Error('Downloads are off');
        const controller=new AbortController();networkRequests.add(controller);job.controllers.add(controller);
        try{
         partNetwork=true;partRead=0;
         try{partResponse=await fetch(absolute(part.path),{cache:'no-store',credentials:'same-origin',signal:controller.signal});}catch(error){if(job.stopped)throw Error('Stopped');if(revoked()||controller.signal.aborted)throw Error('Downloads are off');const fetchTypeError=error instanceof TypeError||error&&typeof error==='object'&&error.name==='TypeError';if(fetchTypeError)throw Object.assign(Error('App runtime network request failed'),{code:'runtime-network-error'});throw error;}
         if(revoked()||!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB))throw Error('Downloads are off');
         if(!partResponse.ok)throw Error('App runtime HTTP request failed');
         verifiedPartBytes=await readVerifiedBytes(partResponse,part,partProgress);
         if(!verifiedPartBytes)throw Error('App asset verification failed');
         if(job.stopped||controller.signal.aborted||revoked())throw Error('Stopped');
         await pool.put(partKey,new Response(verifiedPartBytes));
         const storedBytes=await readVerifiedBytes(await pool.match(partKey),part);
         if(!storedBytes)throw Error('App asset storage verification failed');
         verifiedPartBytes=storedBytes;
         if(job.stopped||controller.signal.aborted||revoked())throw Error('Stopped');
        }finally{networkRequests.delete(controller);job.controllers.delete(controller);}
       }
       bodies.push(verifiedPartBytes);assetBytes+=part.bytes;reply({status:'progress',role,completed:index,total:selected.length,bytes:bytes+assetBytes,totalBytes});
      }
      const merged=new Uint8Array(file.bytes);let offset=0;
      for(let i=0;i<bodies.length;i++){const chunk=new Uint8Array(bodies[i]);merged.set(chunk,offset);offset+=chunk.byteLength;bodies[i]=null;}
      bodies.length=0;
      const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',merged))].map(x=>x.toString(16).padStart(2,'0')).join('');
      if(merged.byteLength!==file.bytes||digest!==file.sha256)throw Error('App asset verification failed');
      response=new Response(merged,{headers:{'Content-Type':'application/wasm'}});preverified=true;
     }finally{
      for(const pk of partKeys){const next=(activePartRefs.get(pk)??1)-1;if(next>0)activePartRefs.set(pk,next);else activePartRefs.delete(pk);}
     }
    }else{
     const controller=new AbortController();networkRequests.add(controller);job.controllers.add(controller);
     try{
      networkSource=true;networkRead=0;
      try{response=await fetchAppAsset(file,controller.signal);}catch(error){if(job.stopped)throw Error('Stopped');if(revoked()||controller.signal.aborted)throw Error('Downloads are off');const fetchTypeError=error instanceof TypeError||error&&typeof error==='object'&&error.name==='TypeError';if(fetchTypeError)throw Object.assign(Error('App runtime network request failed'),{code:'runtime-network-error'});throw error;}
      if(revoked()||!await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB))throw Error('Downloads are off');
      if(!response.ok)throw Error('App runtime HTTP request failed');
     }finally{networkRequests.delete(controller);job.controllers.delete(controller);}
    }
    if(Array.isArray(file.parts))networkSource=false;networkRead=0;
    if(job.stopped||revoked())throw Error('Stopped');
    if(!response||(!preverified&&!await verified(response,file,onBytes)))throw Error('App asset verification failed');
    networkSource=false;
    if(job.stopped||revoked())throw Error('Stopped');
    await pool.put(key,response);if(!await verified(await pool.match(key),file))throw Error('App asset storage verification failed');
    await deleteUnusedParts(pool,file.parts);
    if(job.stopped||revoked())throw Error('Stopped');
     bytes+=file.bytes;reply({status:'progress',role,completed:index+1,total:selected.length,bytes,totalBytes});
   }
   if(!acquire&&bytes<totalBytes)throw Error('Runtime not prepared · switch Online to prepare');
   reply({status:'prepared',role,assets:selected.length,bytes,downloadedBytes});
   }catch(error){
    const failure=job.stopped?Error('Stopped'):revoked()?Error('Downloads are off'):error;
    const code=productAssetFailureCode(failure);
    reply({status:'failed',error:failure instanceof Error?failure.message:'App runtime preparation failed',code,downloadedBytes,...(code==='runtime-not-prepared'?{totalBytes,missingBytes:totalBytes-bytes}:{})});
   }
  })().finally(()=>productAssetJobs.delete(operationId));
  event.waitUntil?.(work);return;
 }
 if(event.data?.type==='cancel-product-assets'){
  const source=event.source,job=productAssetJobs.get(event.data.operationId);if(source?.type==='window'&&job?.clientId===source.id){job.stopped=true;for(const controller of job.controllers)controller.abort();}return;
 }
 if(event.data?.type==='network-offline'){
  const source=event.source;
  if(source?.type!=='window'||!source.id||new URL(source.url).origin!==self.location.origin){event.ports[0]?.postMessage({offline:false});return;}
  const work=(async()=>{
   if(await readAppNetworkAccess(typeof indexedDB==='undefined'?undefined:indexedDB)){event.ports[0]?.postMessage({offline:false});return;}
   networkEpoch++;hfGrants.clear();for(const controller of networkRequests)controller.abort();networkRequests.clear();
   event.ports[0]?.postMessage({offline:true});
  })();event.waitUntil?.(work);return;
 }
 if(event.data?.type==='allow-huggingface-request'){
  const {url,range}=event.data,source=event.source;let allowed=false;
  try{allowed=source?.type==='window'&&!!source.id&&new URL(source.url).origin===self.location.origin&&typeof url==='string'&&typeof range==='string'&&hfRequestAllowed(url,range);}catch{}
  for(const [key,expires]of hfGrants)if(expires<=Date.now())hfGrants.delete(key);
  if(allowed){const key=hfKey(source.id,url,range);if(hfGrants.size>=32&&!hfGrants.has(key))allowed=false;else hfGrants.set(key,Date.now()+30000);}
  event.ports[0]?.postMessage({allowed});return;
 }
 if(event.data?.type==='activate-update')self.skipWaiting();if(event.data==='build')event.ports[0]?.postMessage({build:BUILD,cache:CACHE,assets:FILES.length});
});
`;}
