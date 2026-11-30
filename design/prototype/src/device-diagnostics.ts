import {WEBGPU_DIAGNOSTIC_LIMIT_NAMES,type DeviceDiagnosticReport,type DiagnosticCheck,type HardwareDiagnostic,type ModelGenerationDiagnostic,type OfflineRestartMarker,type SavedDeviceDiagnosticReport,type WasmThreadDiagnostic,type WebGpuDiagnostic,type WebGpuVendor} from './device-test-contract.ts';
// @ts-expect-error Shared worker adapter preflight.
import {requestHighPerformanceAdapter} from '../../../dist/webgpu-preflight.js';
export function isIOSDiagnosticEnvironment(platform:string,userAgent:string):boolean{return /iphone|ipad|ipod|ios/i.test(platform+' '+userAgent);}
export function offlineRestartManualSteps(platform:string,userAgent:string,standalone:boolean):string[]{
 if(isIOSDiagnosticEnvironment(platform,userAgent))return standalone?['Select Run tests in Settings > Developer.','Switch iPhone to Airplane Mode, force-close BabelShelf, and reopen it from the Home Screen.','The return check runs automatically. Open Settings > Developer and copy the saved report.']:['Open BabelShelf from its Home Screen icon before starting the one-run cold-restart check. Browser-tab and installed-PWA storage can differ.','In the Home Screen app, open Settings > Developer and select Run tests.','Switch iPhone to Airplane Mode, force-close BabelShelf, and reopen it from the Home Screen. The return check runs automatically.'];
 return standalone?['Select Run tests in Settings > Developer.','Disconnect the device from the network, close BabelShelf, and reopen the installed app.','The return check runs automatically. Open Settings > Developer and copy the saved report.']:['Open BabelShelf from its installed app launcher before starting the one-run cold-restart check. Browser-tab and installed-app storage can differ.','In the installed app, open Settings > Developer and select Run tests.','Disconnect the device from the network, close BabelShelf, and reopen the installed app. The return check runs automatically.'];
}

/** Short, bounded labels for comparing local device runs. These are browser claims, not verified hardware identity. */
export function describeDiagnosticEnvironment(platform:string,userAgent:string):string{
 const ua=userAgent.slice(0,512),lower=ua.toLowerCase();
 const device=/ipad|macintosh/.test(lower)&&/mobile/.test(lower)?'iPad':/iphone|ipod/.test(lower)?'iPhone':/android/.test(lower)?'Android':/windows/.test(lower)?'Windows':/macintosh|mac os x/.test(lower)?'Mac':/linux/.test(lower)?'Linux':/win/i.test(platform)?'Windows':/mac|iphone|ipad/i.test(platform)?'Apple device':/linux/i.test(platform)?'Linux':'Device unknown';
 const browserMatch:readonly [RegExp,string][]=[[/edga\//i,'Edge'],[/edgios\//i,'Edge'],[/edg\//i,'Edge'],[/opr\//i,'Opera'],[/crios\//i,'Chrome'],[/chrome\//i,'Chrome'],[/fxios\//i,'Firefox'],[/firefox\//i,'Firefox'],[/version\//i,'Safari'],[/safari\//i,'Safari']];
 let browser='Browser unknown';
 for(const [pattern,name] of browserMatch){const match=ua.match(pattern);if(match){const version=ua.slice(match.index!+match[0].length).match(/^[\d.]+/)?.[0];browser=version?`${name} ${version}`:name;break;}}
 return `${device} · ${browser}`;
}
export function canRunSelectedModelDiagnostic(input:{modelSelected:boolean;filesPresent:boolean;busy:boolean;otherModelLoaded:boolean}){return input.modelSelected&&input.filesPresent&&!input.busy&&!input.otherModelLoaded;}
/** iOS exposes Home Screen launch both through display-mode and its legacy Safari standalone flag. */
export function isStandalonePwa(displayModeStandalone:boolean,iosStandalone?:boolean){return displayModeStandalone||iosStandalone===true;}
export function wasmThreadCapability(input:{crossOriginIsolated?:boolean;sharedArrayBuffer?:boolean;sharedWasmMemory?:boolean}={}){
 const crossOriginIsolated=input.crossOriginIsolated??globalThis.crossOriginIsolated===true;
 const sharedArrayBuffer=input.sharedArrayBuffer??typeof SharedArrayBuffer!=='undefined';
 let sharedWasmMemory=input.sharedWasmMemory;
 if(sharedWasmMemory===undefined){try{const memory=new WebAssembly.Memory({initial:1,maximum:1,shared:true});sharedWasmMemory=typeof SharedArrayBuffer!=='undefined'&&memory.buffer instanceof SharedArrayBuffer;}catch{sharedWasmMemory=false;}}
 return {crossOriginIsolated,sharedArrayBuffer,sharedWasmMemory,prerequisitesReady:crossOriginIsolated&&sharedArrayBuffer&&sharedWasmMemory};
}
const emptyWebGpuDiagnostic=():WebGpuDiagnostic=>({available:false,fallbackAdapter:null,features:[],limits:{}});
const indexedDbNameCollision='Temporary IndexedDB name collision; existing database left untouched';
const probeId=()=>{
 const cryptoApi=globalThis.crypto;
 if(cryptoApi?.randomUUID)return cryptoApi.randomUUID();
 if(cryptoApi?.getRandomValues){const bytes=cryptoApi.getRandomValues(new Uint8Array(16));return Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');}
 throw Error('Secure random identifiers unavailable');
};

/** Adds browser-observed return signals without claiming proof of OS-level actions. */
export function completeOfflineRestartReport(report:DeviceDiagnosticReport,marker:OfflineRestartMarker):DeviceDiagnosticReport{
 const controlled=report.checks.find(check=>check.id==='service-worker')?.status==='pass',offline=!report.onlineSignal,success=controlled&&offline&&report.standalone;
 const ios=isIOSDiagnosticEnvironment(report.platform,report.userAgent),systemState={id:ios?'ios-system-state':'os-system-state',status:'warning' as const,detail:ios?'The browser cannot verify iOS Airplane Mode, force-close, device model, or OS version.':'The browser cannot verify OS-level network state, app termination, device model, or OS version.'},systemLimit=ios?'iOS Airplane Mode and force-close are not independently verifiable.':'OS-level network disconnection and app termination are not independently verifiable.';
 const checks=report.checks.filter(check=>check.id!=='offline-cold-reopen'&&check.id!=='ios-system-state'&&check.id!=='os-system-state');
 return {...report,checks:[...checks,{id:'offline-cold-reopen',status:success?'pass':'warning',detail:success?`App returned with its local marker under a service worker while the browser reports offline and standalone mode. ${systemLimit}`:`Return was observed, but standalone mode, service-worker control, or offline browser signal was missing. ${systemLimit}`},systemState],offlineRestart:{startedAt:marker.startedAt,previousBuild:marker.appBuild,returnObserved:true,baseline:marker.baseline},...(marker.baseline.modelGeneration?{modelGeneration:marker.baseline.modelGeneration}:{}),scope:[...report.scope,ios?'The app observed a return with a persisted test marker. The browser cannot prove that iOS force-closed the app or that Airplane Mode was enabled.':'The app observed a return with a persisted test marker. The browser cannot verify OS-level network disconnection or app termination.'],manualSteps:[]};
}

/** Records an interrupted one-run attempt without automatically executing the probes again. */
export function completeInterruptedOfflineRestartReport(report:DeviceDiagnosticReport,marker:OfflineRestartMarker):DeviceDiagnosticReport{
 const ios=isIOSDiagnosticEnvironment(report.platform,report.userAgent),detail=`The single post-restart diagnostic attempt was interrupted. It was not run again automatically; ${ios?'iOS Airplane Mode and force-close':'OS-level network state and app termination'} remain unverifiable.`;
 const checks=report.checks.filter(check=>check.id!=='offline-cold-reopen'&&check.id!=='ios-system-state'&&check.id!=='os-system-state');
 const selectedModel=report.selectedModel?.id===marker.modelTestModel?report.selectedModel:undefined;
 const modelGeneration=marker.modelTestRequested?{status:'interrupted' as const,model:marker.modelTestModel??report.selectedModel?.id??'unknown',modelRevision:selectedModel?.revision??'unknown',runtimeRevision:selectedModel?.runtimeRevision??'unknown',failureType:'return-attempt-interrupted'}:undefined;
 return {...report,createdAt:new Date().toISOString(),checks:[...checks,{id:'offline-cold-reopen',status:'warning',detail},{id:ios?'ios-system-state':'os-system-state',status:'warning',detail:ios?'The browser cannot verify iOS Airplane Mode, force-close, device model, or OS version.':'The browser cannot verify OS-level network state, app termination, device model, or OS version.'}],offlineRestart:{startedAt:marker.startedAt,previousBuild:marker.appBuild,returnObserved:true,baseline:marker.baseline},...(modelGeneration?{modelGeneration}:{}),manualSteps:[],scope:[...report.scope,'The return diagnostic was interrupted after its one allowed attempt; it was not automatically repeated. The report preserves the baseline and does not claim the offline restart passed.',...(modelGeneration?['The requested model smoke has no completed result because its single post-restart attempt was interrupted; it will not be retried automatically.']:[])]};
}

type DiagnosticEnvironment={
 now?:()=>Date;
 isSecureContext?:boolean;
 platform?:string;
 userAgent?:string;
 standalone?:boolean;
 online?:boolean;
 serviceWorker?:Pick<ServiceWorkerContainer,'controller'>|null;
 appBuild?:string;
 cacheStorage?:(Pick<CacheStorage,'keys'>&Partial<Pick<CacheStorage,'open'|'delete'>>)|null;
 storage?:Pick<Storage,'setItem'|'getItem'|'removeItem'>|null;
 indexedDB?:Pick<IDBFactory,'open'|'deleteDatabase'>|null;
 opfs?:{getDirectory:()=>Promise<Pick<FileSystemDirectoryHandle,'getFileHandle'|'removeEntry'>>}|null;
 gpu?:{requestAdapter:(options?:{powerPreference?:'low-power'|'high-performance'})=>Promise<unknown>}|null;
 webgpuProbeTimeoutMs?:number;
 crossOriginIsolated?:boolean;
 sharedArrayBuffer?:boolean;
 sharedWasmMemory?:boolean;
 hardwareConcurrency?:number;
 deviceMemoryGiB?:number;
 applicationSmoke?:()=>Promise<void>;
 inferenceLocks?:boolean;
 selectedModel?:string;
 selectedModelRevision?:string;
 selectedModelEngine?:string;
 selectedModelBackend?:'webgpu'|'cpu-wasm';
 selectedModelContextTokens?:number;
 selectedModelQuantization?:string;
 runtimeRevision?:string;
 modelFilesPresent?:boolean;
 modelLoaded?:boolean;
 connectionMode?:'offline'|'online';
 bundle?:string;
};

async function indexedDbProbe(factory:Pick<IDBFactory,'open'|'deleteDatabase'>,name:string):Promise<boolean>{
 let db:IDBDatabase|undefined;let created=false;let testError:unknown;
 try{await new Promise<void>((resolve,reject)=>{const request=factory.open(name,1);request.onupgradeneeded=()=>{created=true;request.result.createObjectStore('probe');};request.onerror=()=>reject(request.error??Error('IndexedDB open failed'));request.onsuccess=()=>{db=request.result;if(!created){reject(Error(indexedDbNameCollision));return;}try{const tx=db.transaction('probe','readwrite'),store=tx.objectStore('probe'),value='local-test';store.put(value,'roundtrip');const read=store.get('roundtrip');read.onsuccess=()=>{if(read.result!==value)tx.abort();};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error??Error('IndexedDB transaction failed'));tx.onabort=()=>reject(tx.error??Error('IndexedDB transaction aborted'));}catch(error){reject(error);}};});}
 catch(error){testError=error;}
 finally{db?.close();}
 if(created){try{await new Promise<void>((resolve,reject)=>{const request=factory.deleteDatabase(name);request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error??Error('IndexedDB cleanup failed'));request.onblocked=()=>reject(Error('IndexedDB cleanup blocked'));});}
 catch(error){throw Error(`Temporary IndexedDB cleanup failed: ${error instanceof Error?error.message:'blocked'}`);}}
 if(testError)throw testError;
 return true;
}

async function opfsProbe(storage:{getDirectory:()=>Promise<Pick<FileSystemDirectoryHandle,'getFileHandle'|'removeEntry'>>},name:string):Promise<void>{
 const root=await storage.getDirectory();let created=false,writer:FileSystemWritableFileStream|undefined,testError:unknown;
 try{
  let collision=false;
  try{await root.getFileHandle(name);collision=true;}catch(error){if((error as DOMException)?.name!=='NotFoundError')throw error;}
  if(collision)throw Error('Temporary OPFS name collision; existing file left untouched');
  const handle=await root.getFileHandle(name,{create:true});created=true;writer=await handle.createWritable();const expected=new TextEncoder().encode('babelshelf-opfs-probe-v1');
  await writer.write(expected);await writer.close();writer=undefined;
  const actual=new Uint8Array(await(await handle.getFile()).arrayBuffer());
  if(actual.length!==expected.length||actual.some((value,index)=>value!==expected[index]))throw Error('Temporary OPFS roundtrip failed');
 }catch(error){testError=error;}
 finally{
  if(writer)await writer.abort().catch(()=>{});
  if(created)try{await root.removeEntry(name);}catch(error){throw Error(`Temporary OPFS cleanup failed: ${error instanceof Error?error.message:'blocked'}`);}
 }
 if(testError)throw testError;
}

export async function cacheRoundtripProbe(cache:Pick<CacheStorage,'keys'|'open'|'delete'>,timeoutMs=5000):Promise<DiagnosticCheck>{
 let expired=false,timer:ReturnType<typeof setTimeout>|undefined;
 const id='cache-roundtrip';
 const work=(async():Promise<DiagnosticCheck>=>{
  let name='',created=false,passed=false,cleaned=false;
  try{
   name=`babelshelf-diagnostic-${probeId()}`;
   if((await cache.keys()).includes(name))throw Error('Temporary cache name collision');
   if(expired)return {id,status:'warning',detail:'Cache check timed out'};
   const temporary=await cache.open(name);created=true;
   if(expired)return {id,status:'warning',detail:'Cache check timed out'};
   const key=typeof location!=='undefined'?new URL('./.babelshelf-diagnostic',location.href).href:'https://babelshelf.invalid/.babelshelf-diagnostic';
   await temporary.put(key,new Response('cache-check'));
   if(!expired)passed=(await (await temporary.match(key))?.text())==='cache-check';
  }catch{}finally{if(created)try{cleaned=await cache.delete(name);}catch{}}
  return {id,status:passed&&cleaned?'pass':'fail',detail:passed&&cleaned?'Temporary cache write/read/delete passed':created&&!cleaned?'Temporary cache check failed · cleanup not confirmed':'Temporary cache write/read check failed'};
 })();
 try{return await Promise.race([work,new Promise<DiagnosticCheck>(resolve=>{timer=setTimeout(()=>{expired=true;resolve({id,status:'warning',detail:'Cache check timed out · temporary cleanup may be pending'});},Math.max(0,timeoutMs));})]);}
 finally{if(timer!==undefined)clearTimeout(timer);}
}

async function boundedCacheKeys(cache:Pick<CacheStorage,'keys'>,timeoutMs=5000):Promise<string[]>{
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{return await Promise.race([cache.keys(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error('Cache check timed out')),timeoutMs);})]);}
 finally{if(timer!==undefined)clearTimeout(timer);}
}

export async function inspectWebGpuAdapter(gpu:NonNullable<DiagnosticEnvironment['gpu']>,timeoutMs=8000):Promise<WebGpuDiagnostic>{
 let adapter:{features?:Iterable<unknown>;limits?:Record<string,unknown>;isFallbackAdapter?:unknown;info?:{vendor?:unknown;architecture?:unknown}}|null;
 try{adapter=await requestHighPerformanceAdapter(gpu,{timeoutMs}) as typeof adapter;}
 catch(error){
  const code=(error as {code?:unknown}|null)?.code;
  const probeStatus=code==='webgpu_unavailable'?'unavailable':code==='webgpu_check_timeout'?'timed-out':'failed';
  return {...emptyWebGpuDiagnostic(),probeStatus};
 }
 try{
  if(!adapter)return {...emptyWebGpuDiagnostic(),probeStatus:'unavailable'};
  const features=[...new Set(Array.from(adapter.features??[]).filter((feature):feature is string=>typeof feature==='string'&&/^[a-z0-9-]{1,64}$/.test(feature)))].sort().slice(0,64),limits:WebGpuDiagnostic['limits']={};
  for(const name of WEBGPU_DIAGNOSTIC_LIMIT_NAMES){const value=adapter.limits?.[name];if(typeof value==='number'&&Number.isSafeInteger(value)&&value>0)limits[name]=value;}
  // GPUAdapterInfo is a separate browser capability hint, not proof of the
  // adapter used by the selected runtime. Keep only broad vendor categories,
  // a short architecture token, and never include the device name.
  const vendorAliases:Record<string,WebGpuVendor>={amd:'amd',apple:'apple',arm:'arm',google:'google',intel:'intel',mediatek:'mediatek',microsoft:'microsoft',nvidia:'nvidia',qualcomm:'qualcomm',samsung:'samsung'};
  const rawVendor=typeof adapter.info?.vendor==='string'?adapter.info.vendor.trim().toLowerCase():'';
  const vendor=rawVendor?(vendorAliases[rawVendor]??'other'):undefined;
  const rawArchitecture=typeof adapter.info?.architecture==='string'?adapter.info.architecture.trim().toLowerCase():'';
  const architecture=/^[a-z0-9]+(?:[._-][a-z0-9]+){0,5}$/.test(rawArchitecture)&&rawArchitecture.length<=48?rawArchitecture:undefined;
  return {available:true,probeStatus:'available',fallbackAdapter:typeof adapter.isFallbackAdapter==='boolean'?adapter.isFallbackAdapter:null,...(vendor?{vendor}:{}),...(architecture?{architecture}:{}),features,limits};
 }catch{return {...emptyWebGpuDiagnostic(),probeStatus:'failed'};}
}

/** Runs bounded, local-only environment checks. Model generation is handled separately by the UI flow. */
export async function runDeviceDiagnostics(env:DiagnosticEnvironment={}):Promise<DeviceDiagnosticReport>{
 const now=env.now??(()=>new Date()),checks:DiagnosticCheck[]=[];
 const add=(id:string,status:DiagnosticCheck['status'],detail:string)=>checks.push({id,status,detail:detail.slice(0,180)});
 const standalone=env.standalone??(typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches);
 const secure=env.isSecureContext??globalThis.isSecureContext;
 add('secure-context',secure?'pass':'fail',secure?'Secure context available':'Secure context required for PWA capabilities');
 const controller=env.serviceWorker===undefined?(typeof navigator!=='undefined'?navigator.serviceWorker:undefined):env.serviceWorker;
 add('service-worker',controller?.controller?'pass':'fail',controller?.controller?'This page is controlled by a service worker':'No active service worker controls this page');
 add('app-build',env.appBuild&&env.appBuild!=='Unknown'&&env.appBuild!=='Unavailable'?'pass':'warning',env.appBuild??'Build identity unavailable');
 add('home-screen-launch',standalone?'pass':'warning',standalone?'Installed standalone display mode detected':'Opened in a browser tab; open the installed app before starting the one-run cold-restart check');

 const cache=env.cacheStorage===undefined?(typeof caches!=='undefined'?caches:undefined):env.cacheStorage;
 try{
  const keys=cache?await boundedCacheKeys(cache):[],current=!!env.appBuild&&/^[a-f0-9]{16}$/.test(env.appBuild)&&keys.includes('babelshelf-product-'+env.appBuild);
  const otherBuilds=keys.filter(name=>/^babelshelf-product-[a-f0-9]{16}$/.test(name)&&name!=='babelshelf-product-'+env.appBuild).length;
  add('offline-cache',current?'pass':'warning',`${current?'Current build cache listed':'Current build cache not listed'}; ${otherBuilds} other app build(s); offline restart not proven`);
 }
 catch{add('offline-cache','warning','Cache storage could not be inspected');}

 if(!cache?.open||!cache.delete)add('cache-roundtrip','not-run','Cache write/read check unavailable');
 else {const check=await cacheRoundtripProbe(cache as Pick<CacheStorage,'keys'|'open'|'delete'>);add(check.id,check.status,check.detail);}

 const storage=env.storage===undefined?(typeof localStorage!=='undefined'?localStorage:undefined):env.storage;
 if(!storage)add('storage-roundtrip','fail','Local storage unavailable');
 else {let key='';try{key=`babelshelf.diagnostic-probe.${probeId()}`;storage.setItem(key,'ok');const passed=storage.getItem(key)==='ok';storage.removeItem(key);add('storage-roundtrip',passed?'pass':'fail',passed?'Temporary local write/read/remove passed':'Temporary local roundtrip failed');}catch{if(key)try{storage.removeItem(key);}catch{}add('storage-roundtrip','fail','Temporary local storage probe failed');}}

 const idb=env.indexedDB===undefined?(typeof indexedDB!=='undefined'?indexedDB:undefined):env.indexedDB;
 if(!idb)add('indexeddb-roundtrip','fail','IndexedDB unavailable');
 else {try{const name=`babelshelf-diagnostic-${probeId()}`;await indexedDbProbe(idb,name);add('indexeddb-roundtrip','pass','Temporary isolated database write/read/delete passed');}catch(error){add('indexeddb-roundtrip','fail',error instanceof Error&&error.message===indexedDbNameCollision?indexedDbNameCollision:'Temporary IndexedDB probe failed');}}
 if(!idb)add('memory-store-smoke','not-run','IndexedDB unavailable');
 else if(!env.applicationSmoke)add('memory-store-smoke','not-run','Isolated Memory workflow was not supplied');
 else {try{await env.applicationSmoke();add('memory-store-smoke','pass','Isolated production Memory workflow passed · temporary database deleted');}catch(error){const stage=(error as {stage?:unknown})?.stage,details:Record<string,string>={setup:'Temporary Memory database setup failed',initialize:'Temporary Memory initialization failed',write:'Memory create check failed',read:'Memory read check failed',search:'Memory search check failed',revise:'Memory correction-history check failed',backup:'Memory backup validation failed',withdraw:'Memory withdrawal check failed',cleanup:'Temporary Memory cleanup failed'},detail=typeof stage==='string'&&Object.hasOwn(details,stage)?details[stage]:'Isolated production Memory workflow failed · reason unavailable';add('memory-store-smoke','fail',detail);}}

 const opfs=env.opfs===undefined?(typeof navigator!=='undefined'&&typeof navigator.storage?.getDirectory==='function'?navigator.storage:undefined):env.opfs;
 if(!opfs)add('opfs-roundtrip','not-run','Origin Private File System unavailable; OPFS model assets cannot be checked');
 else {try{await opfsProbe(opfs,`babelshelf-diagnostic-${probeId()}`);add('opfs-roundtrip','pass','Temporary OPFS file write/read/delete passed');}catch{add('opfs-roundtrip','fail','Temporary OPFS file check failed · existing files were not intentionally modified');}}

 const inferenceLocks=env.inferenceLocks??(typeof navigator!=='undefined'&&!!navigator.locks);
 add('cross-tab-inference',inferenceLocks?'pass':'warning',inferenceLocks?'Web Locks API available for origin-wide model coordination':'Web Locks API unavailable · simultaneous BabelShelf tabs may compete for device memory');

 const wasmThreads=wasmThreadCapability({crossOriginIsolated:env.crossOriginIsolated,sharedArrayBuffer:env.sharedArrayBuffer,sharedWasmMemory:env.sharedWasmMemory});
 add('wasm-threads',wasmThreads.prerequisitesReady?'pass':'warning',wasmThreads.prerequisitesReady?'Cross-origin isolation and shared WebAssembly memory available; runtime thread-pool use is not verified':'Shared WebAssembly threading prerequisites unavailable; CPU engines should use their single-thread fallback');
 const gpu=env.gpu===undefined?(globalThis.navigator as Navigator&{gpu?:NonNullable<DiagnosticEnvironment['gpu']>}|undefined)?.gpu:env.gpu;
 let webgpu=emptyWebGpuDiagnostic();
 if(!gpu)add('webgpu','not-run','WebGPU API unavailable; CPU/WASM may still be supported');
 else {
  const probeTimeout=env.webgpuProbeTimeoutMs??8000;
  if(!Number.isSafeInteger(probeTimeout)||probeTimeout<1||probeTimeout>30000)throw Error('Invalid WebGPU diagnostic timeout');
  webgpu=await inspectWebGpuAdapter(gpu,probeTimeout);
  const detail=webgpu.probeStatus==='available'?'Adapter available; high-performance preference tried with default-selection fallback; limits recorded; model execution and memory fit not tested':webgpu.probeStatus==='unavailable'?'No WebGPU adapter available; CPU/WASM may still be supported':webgpu.probeStatus==='timed-out'?'WebGPU adapter check timed out · availability unknown · retry':'WebGPU adapter check failed · availability unknown · retry';
  add('webgpu',webgpu.available?'pass':'warning',detail);
 }
 if(!env.selectedModel)add('selected-model','not-run','No text model selected');
 else if(!env.modelFilesPresent)add('selected-model','warning',`${env.selectedModel}: model files not verified`);
 else add('selected-model',env.modelLoaded?'pass':'warning',`${env.selectedModel}: files verified${env.modelLoaded?' and model loaded':' ; generation not tested'}`);

 const platform=(env.platform??(typeof navigator!=='undefined'?navigator.platform:'Unknown')).slice(0,80);
 const userAgent=(env.userAgent??(typeof navigator!=='undefined'?navigator.userAgent:'Unknown')).slice(0,240);
 const browserNavigator=typeof navigator!=='undefined'?navigator as Navigator&{deviceMemory?:number}:undefined;
 const reportedProcessors=env.hardwareConcurrency??browserNavigator?.hardwareConcurrency;
 const reportedMemory=env.deviceMemoryGiB??browserNavigator?.deviceMemory;
 const hardware:HardwareDiagnostic|undefined=Number.isSafeInteger(reportedProcessors)&&Number(reportedProcessors)>=1&&Number(reportedProcessors)<=256?{logicalProcessors:Number(reportedProcessors),...(typeof reportedMemory==='number'&&Number.isFinite(reportedMemory)&&reportedMemory>=0.25&&reportedMemory<=1024?{memoryGiBEstimate:Math.round(reportedMemory*4)/4}:{})}:undefined;
 const engine=env.selectedModelEngine&&/^[a-z0-9][a-z0-9._-]{0,79}$/.test(env.selectedModelEngine)?env.selectedModelEngine:undefined,backend=env.selectedModelBackend==='webgpu'||env.selectedModelBackend==='cpu-wasm'?env.selectedModelBackend:undefined;
 const contextTokens=Number.isSafeInteger(env.selectedModelContextTokens)&&Number(env.selectedModelContextTokens)>=1&&Number(env.selectedModelContextTokens)<=262144?Number(env.selectedModelContextTokens):undefined;
 const quantization=typeof env.selectedModelQuantization==='string'&&env.selectedModelQuantization.length<=100?env.selectedModelQuantization:undefined;
 const selectedModel=env.selectedModel?{id:env.selectedModel.slice(0,120),revision:(env.selectedModelRevision??'unknown').slice(0,120),...(engine?{engine}:{}),...(backend?{backend}:{}),runtimeRevision:(env.runtimeRevision??'unknown').slice(0,120),...(contextTokens?{contextTokens}:{}),...(quantization?{quantization}:{}),filesPresent:env.modelFilesPresent??false,loaded:env.modelLoaded??false}:undefined;
 const manualSteps=offlineRestartManualSteps(platform,userAgent,standalone);
 return {schema:1,createdAt:now().toISOString(),appBuild:(env.appBuild??'Unknown').slice(0,40),bundle:(env.bundle??'Unknown').slice(0,100),platform,userAgent,standalone,connectionMode:env.connectionMode??'offline',onlineSignal:env.online??(typeof navigator!=='undefined'&&navigator.onLine===true),checks,webgpu,wasmThreads,...(hardware?{hardware}:{}),manualSteps,...(selectedModel?{selectedModel}:{}),scope:['Checks run in this PWA on this device.','Browser-reported logical processor count and coarse memory estimate are hints only; they do not prove physical core topology, available memory, runtime utilization, or model fit.','Selected engine/backend identify the registered execution route; they do not prove which hardware adapter executed the model.','WebGPU data may include bounded browser-reported vendor and architecture hints from a separate adapter probe; they do not prove selected-runtime use or model fit. Device name is omitted.','Configured contextTokens records the selected model context limit; it does not measure allocated memory.','WASM thread readiness records browser prerequisites only and does not prove a selected engine used a worker pool.','Online status is only a browser signal; cached assets do not prove a successful offline cold launch.','This run does not inspect knowledge files, prompts, model output, or send data.','Model readiness is not a generation, quality, thermal, or sustained-performance test.']};
}

export function formatDeviceDiagnosticReport(report:SavedDeviceDiagnosticReport):string{return JSON.stringify(report,null,2);}
