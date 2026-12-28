export type OfflineShellStatus='Not prepared'|'Checking'|'Installing'|'Installed'|'Preparation failed'|'Unavailable';
let snapshot:Readonly<{status:OfflineShellStatus;detail?:string}>={status:'Not prepared'};
const listeners=new Set<()=>void>();
export const offlineShellSnapshot=()=>snapshot;
export const offlineShellStatus=()=>snapshot.status;
/** Verify the active worker's cached shell without fetching or changing data. */
export async function checkOfflineAppShell(worker:Pick<ServiceWorker,'postMessage'>|null|undefined,timeoutMs=15000):Promise<'ready'|'missing'|'unknown'>{
 if(!worker||typeof MessageChannel==='undefined')return 'unknown';
 return new Promise(resolve=>{
  const channel=new MessageChannel();let done=false;
  const finish=(value:'ready'|'missing'|'unknown')=>{if(done)return;done=true;clearTimeout(timer);channel.port1.close();channel.port2.close();resolve(value);};
  const timer=setTimeout(()=>finish('unknown'),Math.max(0,timeoutMs));
  channel.port1.onmessage=event=>finish(event.data?.status==='ready'?'ready':event.data?.status==='missing'?'missing':'unknown');
  channel.port1.onmessageerror=()=>finish('unknown');
  try{worker.postMessage({type:'check-app-shell'},[channel.port2]);}catch{finish('unknown');}
 });
}
type ShellHealth='ready'|'missing'|'unknown';
/** Latest check owns the display; late results cannot overwrite a retry or repair. */
export function createOfflineShellHealthProbe(check:()=>Promise<ShellHealth>,publish:(value:ShellHealth|'checking')=>void){
 let generation=0;
 return {async check(){const current=++generation;publish('checking');let value:ShellHealth;try{value=await check();}catch{value='unknown';}if(current===generation)publish(value);return value;},cancel(){generation++;}};
}
/** Reacquire missing pinned shell assets only after an explicit user action. */
export async function repairOfflineAppShell(worker:Pick<ServiceWorker,'postMessage'>|null|undefined,online:boolean,timeoutMs=120000):Promise<void>{
 if(!worker||typeof MessageChannel==='undefined'||typeof crypto==='undefined'||typeof crypto.randomUUID!=='function')throw Error('App repair unavailable · update app');
 const operationId=crypto.randomUUID();
 await new Promise<void>((resolve,reject)=>{
  const channel=new MessageChannel();let done=false;
  const finish=(error?:Error)=>{if(done)return;done=true;clearTimeout(timer);channel.port1.close();channel.port2.close();error?reject(error):resolve();};
  const timer=setTimeout(()=>{try{worker.postMessage({type:'cancel-app-shell-repair',operationId});}catch{}finish(Error('App repair timed out · retry'));},Math.max(0,timeoutMs));
  channel.port1.onmessage=event=>finish(event.data?.status==='ready'?undefined:Error(event.data?.status==='offline'?'Select Online to repair app':event.data?.status==='disconnected'?'Connect to repair offline app':'App repair failed · update app or retry'));
  channel.port1.onmessageerror=()=>finish(Error('App repair failed · update app or retry'));
  try{worker.postMessage({type:'repair-app-shell',operationId,localOnly:!online},[channel.port2]);}catch{finish(Error('App repair unavailable · update app'));}
 });
}
export function subscribeOfflineShell(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
function report(status:OfflineShellStatus,detail?:string){snapshot=detail?{status,detail}:{status};for(const listener of [...listeners])try{listener();}catch{}}
let initialization=0,stopObserving:(()=>void)|null=null;
// WebKit can lose CacheStorage readback when the first installer exits.
// Retain only the current shell handles across retries, never model data.
let retryCaches:{build:string;handles:Promise<Cache[]>}|undefined;
function retainInstallCaches(build:unknown){
 if(typeof build!=='string'||!/^[a-f0-9]{16}$/.test(build))return;
 try{
  if(retryCaches?.build===build)return;
  const handles=Promise.all([caches.open('babelshelf-product-'+build),caches.open('babelshelf-product-assets-v1')]);
  retryCaches={build,handles};
  handles.catch(()=>{if(retryCaches?.handles===handles)retryCaches=undefined;});
 }catch{/* Storage failure is reported by the worker. */}
}
// Keep browser errors, URLs and response content out of the UI.
function installFailureDetail(data:unknown){
 if(!data||typeof data!=='object'||!('type' in data)||data.type!=='app-update-install-failed'||!('stage' in data))return;
 switch(data.stage){
  case 'open-build-cache':case 'open-shared-cache':case 'store-asset':case 'write-manifest':
   if('errorName' in data){
    if(data.errorName==='CacheReadbackError')return 'The browser could not read back the saved app files correctly. Check site storage settings or try another browser.';
    if(data.errorName==='QuotaExceededError')return 'Not enough browser storage for the offline app. Free up device space and retry.';
   }
   return 'Offline storage could not be verified. Check available space and site storage permissions, then retry.';
  case 'http-response':
   if('status' in data&&typeof data.status==='number'&&Number.isInteger(data.status)&&data.status>=400&&data.status<=599)
    return 'App file unavailable (HTTP '+data.status+'). Retry when the site is available.';
   return;
  case 'verify-response':return 'App file verification failed. Retry the download.';
 }
}
// Installed describes worker lifecycle only, never model readiness or durable
// offline certification. Failed updates do not invalidate an existing worker.
export function observeOfflineRegistration(registration:ServiceWorkerRegistration,publish:(status:OfflineShellStatus,detail?:string)=>void,container?:ServiceWorkerContainer){
 const observed=new Set<ServiceWorker>();let stopped=false;
 let installing:ServiceWorker|undefined,detail:string|undefined;
 const failure=(event:MessageEvent)=>{
  if(stopped||!installing||event.source!==installing)return;
  if(event.data?.type==='app-install-caches'){retainInstallCaches(event.data.build);return;}
  const message=installFailureDetail(event.data);
  if(message){detail=message;refresh();}
 };
 const refresh=()=>{if(stopped)return;const worker=registration.installing??registration.waiting,active=registration.active;
  if(worker&&worker!==installing&&!active){
   installing=worker;
   detail=undefined;
   container?.addEventListener?.('message',failure);
  }
  for(const candidate of [registration.installing,registration.waiting,active])if(candidate&&typeof candidate.addEventListener==='function'&&!observed.has(candidate)){observed.add(candidate);candidate.addEventListener('statechange',refresh);}
  // During skipWaiting, browsers may clear waiting before assigning active.
  // Keep observing the same new worker instead of treating that handoff as a
  // failed first install.
  const handoff=[...observed].find(candidate=>candidate.state==='activated'||candidate.state==='activating'||candidate.state==='installed');
  const failedInstall=(!active||active.state==='redundant')&&[...observed].some(candidate=>candidate.state==='redundant');
  const state=active?.state==='activated'||handoff?.state==='activated'?'Installed':worker&&worker.state!=='redundant'||handoff||active?.state==='activating'?'Installing':worker?.state==='redundant'||active?.state==='redundant'||failedInstall?'Preparation failed':'Checking';
  if(state==='Installed')retryCaches=undefined;
  if(state==='Installed'&&installing){
   container?.removeEventListener?.('message',failure);
   installing=undefined;
   detail=undefined;
  }
  publish(state,state==='Preparation failed'?detail:undefined);
 };
 registration.addEventListener('updatefound',refresh);refresh();return()=>{stopped=true;container?.removeEventListener?.('message',failure);registration.removeEventListener('updatefound',refresh);for(const worker of observed)worker.removeEventListener?.('statechange',refresh);};
}
// Also embedded in the asset-independent recovery page. Keep this function self-contained.
export function createWorkerDeadline(timeoutMs:number,message:string){
 const expires=Date.now()+Math.max(0,timeoutMs);
 function remaining(){
  const ms=expires-Date.now();
  if(ms<=0)throw Error(message);
  return ms;
 }
 async function call<T>(start:()=>Promise<T>):Promise<T>{
  const ms=remaining();
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
   const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error(message)),ms);});
   const value=await Promise.race([start(),timeout]);
   // After suspension the browser may deliver the reply before its overdue timer.
   remaining();
   return value;
  }finally{clearTimeout(timer);}
 }
 return {call,remaining};
}

const preparationDeadline=(ms=120000)=>createWorkerDeadline(ms,'App preparation timed out · retry');
const updateDeadline=(ms=120000)=>createWorkerDeadline(ms,'Update timed out · try again');

export async function initializeOfflineShell(container:ServiceWorkerContainer|undefined,allowRegister=false,deadline=preparationDeadline()){
 const current=++initialization;stopObserving?.();stopObserving=null;
 if(!container){report('Unavailable');return;}report('Checking');
 try{const existing=await deadline.call(()=>container.getRegistration());if(current!==initialization)return;
  // A failed first install leaves a registration but no usable worker. A later
  // explicit Prepare action must ask the browser to retry that exact app shell;
  // merely observing the same redundant registration would fail immediately.
  const failedFirstInstall=!!existing&&!existing.active&&!existing.installing&&!existing.waiting;
  const registration=allowRegister&&(!existing||failedFirstInstall)?await deadline.call(()=>container.register('./sw.js')):existing;
  if(current!==initialization)return;if(!registration){report('Not prepared');return;}stopObserving=observeOfflineRegistration(registration,report,container);
 }catch{if(current===initialization)report('Preparation failed');}
}
/** Explicitly prepare the app shell while connected, without changing model-download mode. */
export async function prepareOfflineAppShell(container:ServiceWorkerContainer|undefined,online:boolean,timeoutMs=120000):Promise<void>{
 if(!container)throw Error('Offline app unavailable');
 if(!online)throw Error('Connect to prepare offline app');
 const deadline=preparationDeadline(timeoutMs);
 await initializeOfflineShell(container,true,deadline);
 await waitForOfflineShellInstallation(deadline.remaining());
 deadline.remaining();
 if(!container.controller)await new Promise<void>((resolve,reject)=>{
  let done=false;const timer=setTimeout(()=>finish(Error('Offline app is not controlling this page · reopen app')),deadline.remaining());
  const finish=(error?:Error)=>{if(done)return;done=true;clearTimeout(timer);container.removeEventListener('controllerchange',changed);error?reject(error):resolve();};
  const changed=()=>{
   if(!container.controller)return;
   try{deadline.remaining();finish();}catch{finish(Error('Offline app is not controlling this page · reopen app'));}
  };
  container.addEventListener('controllerchange',changed);changed();
 });
}
function waitForOfflineShellInstallation(timeoutMs:number):Promise<void>{
 return new Promise((resolve,reject)=>{
  let done=false,stop=()=>{};const timer=setTimeout(()=>finish(Error('App preparation timed out · retry')),Math.max(0,timeoutMs));
  const finish=(error?:Error)=>{if(done)return;done=true;clearTimeout(timer);stop();error?reject(error):resolve();};
  const check=()=>{const current=offlineShellStatus();if(current==='Installed')finish();else if(current==='Preparation failed'||current==='Unavailable')finish(Error(snapshot.detail??'App preparation failed · retry'));};
  stop=subscribeOfflineShell(check);check();
 });
}
const updateTimeout=()=>Error('Update timed out · try again');
/** Start one user update. Lookup, installation checks and activation share the same clock. */
export function createAppUpdate(container:ServiceWorkerContainer,timeoutMs=120000){
 const deadline=updateDeadline(timeoutMs);
 return {
  getRegistration:()=>deadline.call(()=>container.getRegistration()),
  prepare:()=>initializeOfflineShell(container,true,deadline),
  update:(registration:ServiceWorkerRegistration)=>refreshAppVersion(registration,container,deadline.remaining()),
 };
}
export async function appUpdateOutcome(registration:ServiceWorkerRegistration,timeoutMs=120000):Promise<'Update ready'|'Up to date'>{
 const worker=registration.installing;
 if(worker)await new Promise<void>((resolve,reject)=>{
  const finish=(error?:Error)=>{clearTimeout(timer);worker.removeEventListener('statechange',settle);error?reject(error):resolve();};
  const settle=()=>{if(['installed','activated','redundant'].includes(worker.state))finish(worker.state==='redundant'?Error('Update verification failed'):undefined);};
  const timer=setTimeout(()=>finish(updateTimeout()),Math.max(0,timeoutMs));
  worker.addEventListener('statechange',settle);settle();
 });
 if(registration.waiting?.state==='installed')return 'Update ready';
 if(registration.active?.state==='activated')return 'Up to date';
 throw Error('App cache not prepared');
}

export async function activateWaitingUpdate(registration:ServiceWorkerRegistration,container:ServiceWorkerContainer,timeoutMs=30000):Promise<void>{
 const worker=registration.waiting;
 if(!worker||worker.state!=='installed')throw Error('Update no longer ready · check again');
 await new Promise<void>((resolve,reject)=>{
  let timer:ReturnType<typeof setTimeout>;
  const finish=(error?:Error)=>{clearTimeout(timer);worker.removeEventListener('statechange',check);container.removeEventListener('controllerchange',check);error?reject(error):resolve();};
  const check=()=>{
   if(worker.state==='redundant')finish(Error('Update activation failed'));
   else if(worker.state==='activated'&&container.controller===worker)finish();
  };
  worker.addEventListener('statechange',check);container.addEventListener('controllerchange',check);
  timer=setTimeout(()=>finish(Error('Update activation not confirmed · reopen app to check')),timeoutMs);
  try{worker.postMessage({type:'activate-update'});check();}catch(error){finish(error instanceof Error?error:Error('Update activation failed'));}
 });
}

export async function refreshAppVersion(registration:ServiceWorkerRegistration,container:ServiceWorkerContainer,timeoutMs=120000):Promise<'Updated'|'Up to date'>{
 // Timeout releases the UI, not the browser-owned installation. A later
 // explicit refresh may finish applying that same verified worker.
 const deadline=updateDeadline(timeoutMs);
 // A waiting worker may predate the server. Check once before choosing which verified worker to activate.
 await deadline.call(()=>registration.update());
 const outcome=await appUpdateOutcome(registration,deadline.remaining());
 if(outcome==='Update ready')await activateWaitingUpdate(registration,container,deadline.remaining());
 deadline.remaining();
 return outcome==='Update ready'?'Updated':'Up to date';
}

// This reports the worker controlling the current page, not the newest build
// on the server. Keep it in opt-in diagnostics so a stale client is visible.
export async function activeAppBuild(container:Pick<ServiceWorkerContainer,'controller'>,timeoutMs=2000):Promise<string>{
 const worker=container.controller;if(!worker)return 'Unavailable';
 if(typeof MessageChannel==='undefined')return 'Unknown';
 return new Promise(resolve=>{
  const channel=new MessageChannel();let settled=false;
  const finish=(value:string)=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();channel.port2.close();resolve(value);};
  const timer=setTimeout(()=>finish('Unknown'),Math.max(0,timeoutMs));
  channel.port1.onmessage=event=>finish(typeof event.data?.build==='string'&&/^[a-f0-9]{16}$/.test(event.data.build)?event.data.build:'Unknown');
  channel.port1.onmessageerror=()=>finish('Unknown');
  try{worker.postMessage('build',[channel.port2]);}catch{finish('Unknown');}
 });
}

// Called only after the canonical Offline preference commits. Acknowledgement
// distinguishes enforcement by this controller from an old/uncontrolled page.
export async function enforceOfflineNetwork(worker:Pick<ServiceWorker,'postMessage'>|null|undefined,timeoutMs=5000):Promise<boolean>{
 if(!worker||typeof MessageChannel==='undefined')return false;
 return new Promise(resolve=>{
  const channel=new MessageChannel();let settled=false;
  const finish=(value:boolean)=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();channel.port2.close();resolve(value);};
  const timer=setTimeout(()=>finish(false),Math.max(0,timeoutMs));
  channel.port1.onmessage=event=>finish(event.data?.offline===true);
  channel.port1.onmessageerror=()=>finish(false);
  try{worker.postMessage({type:'network-offline'},[channel.port2]);}catch{finish(false);}
 });
}
