import {isRuntimeExecutionBackend,safeRuntimeMetrics,safeRuntimeLoadMetrics,type RuntimeLoadMetrics,type RuntimeGenerationMetrics} from './runtime-metrics-contract.ts';
import {WEBGPU_DIAGNOSTIC_LIMIT_NAMES,type DiagnosticCheck,type DeviceDiagnosticReport,type DeviceModelTestMode,type DeviceTestMode,type HardwareDiagnostic,type ModelGenerationDiagnostic,type OfflineRestartMarker,type SavedDeviceDiagnosticReport,type SelectedModelDiagnostic,type WasmThreadDiagnostic,type WebGpuDiagnostic} from './device-test-contract.ts';
const offlineRestartKey='babelshelf.device-test.offline-restart.v1';
const savedReportKey='babelshelf.device-test.report.v1';
const offlineRestartTtlMs=24*60*60*1000;
const validWebGpuDiagnostic=(value:unknown):value is WebGpuDiagnostic=>{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>,limits=item.limits,vendors:readonly string[]=['amd','apple','arm','google','intel','mediatek','microsoft','nvidia','qualcomm','samsung','other'];
 return typeof item.available==='boolean'&&(item.probeStatus===undefined||['available','unavailable','failed','timed-out'].includes(String(item.probeStatus)))&&(item.fallbackAdapter===null||typeof item.fallbackAdapter==='boolean')&&(item.vendor===undefined||vendors.includes(String(item.vendor)))&&(item.architecture===undefined||typeof item.architecture==='string'&&/^[a-z0-9]+(?:[._-][a-z0-9]+){0,5}$/.test(item.architecture)&&item.architecture.length<=48)&&Array.isArray(item.features)&&item.features.length<=64&&item.features.every(feature=>typeof feature==='string'&&/^[a-z0-9-]{1,64}$/.test(feature))&&!!limits&&typeof limits==='object'&&!Array.isArray(limits)&&Object.keys(limits).every(key=>(WEBGPU_DIAGNOSTIC_LIMIT_NAMES as readonly string[]).includes(key)&&Number.isSafeInteger((limits as Record<string,unknown>)[key])&&Number((limits as Record<string,unknown>)[key])>0);
};
const validWasmThreadsDiagnostic=(value:unknown):value is WasmThreadDiagnostic=>!!value&&typeof value==='object'&&!Array.isArray(value)&&typeof (value as WasmThreadDiagnostic).crossOriginIsolated==='boolean'&&typeof (value as WasmThreadDiagnostic).sharedArrayBuffer==='boolean'&&typeof (value as WasmThreadDiagnostic).sharedWasmMemory==='boolean'&&typeof (value as WasmThreadDiagnostic).prerequisitesReady==='boolean'&&(value as WasmThreadDiagnostic).prerequisitesReady===((value as WasmThreadDiagnostic).crossOriginIsolated&&(value as WasmThreadDiagnostic).sharedArrayBuffer&&(value as WasmThreadDiagnostic).sharedWasmMemory);
function validHardwareDiagnostic(value:unknown):value is HardwareDiagnostic{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const hardware=value as Record<string,unknown>,processors=hardware.logicalProcessors,memory=hardware.memoryGiBEstimate;
 return Number.isSafeInteger(processors)&&Number(processors)>=1&&Number(processors)<=256&&(memory===undefined||typeof memory==='number'&&Number.isFinite(memory)&&memory>=0.25&&memory<=1024);
}
const validRuntimeMetrics=(value:unknown):value is RuntimeGenerationMetrics=>{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>,allowed=new Set(['countMs','visibleTextTtftMs','generationMs','outputTokens','generationTokensPerSecond','requestedThreads','runtimeThreads','runtimeObservedGpuLayers','runtimeObservedGpuTotalLayers','runtimePromptTokens','runtimeCachedTokens','runtimePrefillMs','runtimeTtftMs','runtimeDecodeMs','runtimeDecodeTokensPerSecond','decodePipelineDepth','executionBackend','gpuFallbackReason','memoryBefore','memoryAfter']);
 for(const [key,entry]of Object.entries(item)){
  if(!allowed.has(key))return false;
  if(key==='memoryBefore'||key==='memoryAfter'){
   if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).length>16||Object.entries(entry).some(([name,n])=>!/^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(name)||typeof n!=='number'||!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER))return false;
  }else if((safeRuntimeMetrics({[key]:entry}) as Record<string,unknown>|undefined)?.[key]!==entry)return false;
 }
 return true;
};
const validLoadMetrics=(value:unknown)=>{if(!value||typeof value!=='object'||Array.isArray(value))return false;const safe=safeRuntimeLoadMetrics(value);return !!safe&&Object.keys(safe).length===Object.entries(value).filter(([,entry])=>entry!==undefined).length;};
const validModelGeneration=(value:unknown):value is ModelGenerationDiagnostic=>{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>;
 return (item.quantization===undefined||typeof item.quantization==='string'&&item.quantization.length<=100)&&(item.testMode===undefined||['quick','performance','full-cycle'].includes(String(item.testMode)))&&(item.workload===undefined||['ready-v1','prose-128-v1','prose-128-v2','warm-64-v1'].includes(String(item.workload)))&&(item.loadState===undefined||['already-loaded','loaded-for-test','not-loaded'].includes(String(item.loadState)))&&(item.assetState===undefined||['reused','prepared','not-run'].includes(String(item.assetState)))&&(item.failureStage===undefined||['load','runtime-setup','model-preparation','model-load','count','generation','warm-generation','output-validation','unload'].includes(String(item.failureStage)))&&['inputTokens','maxOutputTokens','warmOutputTokens','downloadedBytes','expectedModelBytes','runtimeBytesRead','runtimeDownloadedBytes'].every(key=>item[key]===undefined||Number.isSafeInteger(item[key])&&Number(item[key])>=0&&Number(item[key])<=Number.MAX_SAFE_INTEGER)&&['configuredContextTokens','testContextTokens'].every(key=>item[key]===undefined||Number.isSafeInteger(item[key])&&Number(item[key])>=1&&Number(item[key])<=262144)&&['pass','fail','not-run','stopped','interrupted'].includes(String(item.status))&&typeof item.model==='string'&&item.model.length>0&&item.model.length<=120&&typeof item.modelRevision==='string'&&item.modelRevision.length>0&&item.modelRevision.length<=120&&typeof item.runtimeRevision==='string'&&item.runtimeRevision.length>0&&item.runtimeRevision.length<=120&&(['loadDurationMs','durationMs','tokensPerSecond','answerCharacters','preparationDurationMs','runtimePreparationDurationMs','modelStartToFirstTextMs','warmDurationMs','warmTokensPerSecond'].every(key=>item[key]===undefined||typeof item[key]==='number'&&Number.isFinite(item[key])&&item[key]>=0&&item[key]<=Number.MAX_SAFE_INTEGER))&&(item.failureType===undefined||typeof item.failureType==='string'&&item.failureType.length<=80)&&(item.loadMetrics===undefined||validLoadMetrics(item.loadMetrics))&&(item.runtimeMetrics===undefined||validRuntimeMetrics(item.runtimeMetrics))&&(item.warmRuntimeMetrics===undefined||validRuntimeMetrics(item.warmRuntimeMetrics));
};
export function readOfflineRestartMarker(storage:Pick<Storage,'getItem'|'removeItem'>,now=Date.now()):OfflineRestartMarker|null{
 let raw:string|null;try{raw=storage.getItem(offlineRestartKey);}catch{return null;}if(raw===null)return null;
 try{const value=JSON.parse(raw),generation=value?.baseline?.modelGeneration,started=Date.parse(value?.startedAt);if((value?.modelTestMode===undefined||['quick','performance'].includes(value.modelTestMode))&&value?.schema===1&&typeof value.startedAt==='string'&&Number.isFinite(started)&&now>=started&&now-started<=offlineRestartTtlMs&&typeof value.appBuild==='string'&&value.appBuild.length<=40&&(value.returnAttempted===undefined||typeof value.returnAttempted==='boolean')&&(!('modelTestRequested' in value)||typeof value.modelTestRequested==='boolean'&&(value.modelTestRequested===false||typeof value.modelTestModel==='string'&&value.modelTestModel.length>0&&value.modelTestModel.length<=120))&&value.baseline&&Number.isFinite(Date.parse(value.baseline.checkedAt))&&typeof value.baseline.appBuild==='string'&&value.baseline.appBuild.length<=40&&typeof value.baseline.standalone==='boolean'&&typeof value.baseline.onlineSignal==='boolean'&&Array.isArray(value.baseline.checks)&&value.baseline.checks.length<=20&&value.baseline.checks.every((check:DiagnosticCheck)=>typeof check?.id==='string'&&check.id.length<=60&&['pass','fail','warning','not-run'].includes(check.status)&&typeof check.detail==='string'&&check.detail.length<=180)&&(!generation||validModelGeneration(generation)))return value;}catch{}
 try{storage.removeItem(offlineRestartKey);}catch{}return null;
}
export function writeOfflineRestartMarker(storage:Pick<Storage,'setItem'>,marker:OfflineRestartMarker){
 if((marker.modelTestMode!==undefined&&!['quick','performance'].includes(marker.modelTestMode))||marker.schema!==1||!Number.isFinite(Date.parse(marker.startedAt))||typeof marker.appBuild!=='string'||marker.appBuild.length>40||(marker.returnAttempted!==undefined&&typeof marker.returnAttempted!=='boolean')||(marker.modelTestRequested!==undefined&&typeof marker.modelTestRequested!=='boolean')||(marker.modelTestRequested===true&&(typeof marker.modelTestModel!=='string'||!marker.modelTestModel.length||marker.modelTestModel.length>120))||!Number.isFinite(Date.parse(marker.baseline?.checkedAt))||typeof marker.baseline?.appBuild!=='string'||marker.baseline.appBuild.length>40||marker.baseline.checks.length>20||marker.baseline.checks.some(check=>check.id.length>60||check.detail.length>180||!['pass','fail','warning','not-run'].includes(check.status)))throw Error('Invalid offline test marker');
 storage.setItem(offlineRestartKey,JSON.stringify(marker));
}
export function clearOfflineRestartMarker(storage:Pick<Storage,'removeItem'>){storage.removeItem(offlineRestartKey);}
/** Persist the one allowed post-restart attempt before any potentially failing probe starts. */
export function claimOfflineRestartAttempt(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>,marker:OfflineRestartMarker,now=Date.now()):boolean{
 const current=readOfflineRestartMarker(storage,now);
 if(!current||current.startedAt!==marker.startedAt||current.returnAttempted)return false;
 writeOfflineRestartMarker(storage,{...current,returnAttempted:true});return true;
}

function validSelectedModelDiagnostic(value:unknown):value is SelectedModelDiagnostic{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>;
 return typeof item.id==='string'&&item.id.length>0&&item.id.length<=120&&typeof item.revision==='string'&&item.revision.length>0&&item.revision.length<=120&&(item.engine===undefined||typeof item.engine==='string'&&/^[a-z0-9][a-z0-9._-]{0,79}$/.test(item.engine))&&(item.backend===undefined||isRuntimeExecutionBackend(item.backend))&&typeof item.runtimeRevision==='string'&&item.runtimeRevision.length>0&&item.runtimeRevision.length<=120&&(item.contextTokens===undefined||Number.isSafeInteger(item.contextTokens)&&Number(item.contextTokens)>=1&&Number(item.contextTokens)<=262144)&&(item.quantization===undefined||typeof item.quantization==='string'&&item.quantization.length<=100)&&typeof item.filesPresent==='boolean'&&typeof item.loaded==='boolean';
}

function validDiagnosticChecks(value:unknown):value is DiagnosticCheck[]{
 return Array.isArray(value)&&value.length<=30&&value.every(item=>!!item&&typeof item==='object'&&!Array.isArray(item)&&typeof item.id==='string'&&item.id.length<=120&&['pass','fail','warning','not-run'].includes(item.status)&&typeof item.detail==='string'&&item.detail.length<=4000);
}
function validOfflineRestartSummary(value:unknown):value is NonNullable<SavedDeviceDiagnosticReport['offlineRestart']>{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>,baseline=item.baseline as Record<string,unknown>|undefined;
 return typeof item.startedAt==='string'&&typeof item.previousBuild==='string'&&item.returnObserved===true&&!!baseline&&typeof baseline==='object'&&!Array.isArray(baseline)&&typeof baseline.checkedAt==='string'&&typeof baseline.appBuild==='string'&&typeof baseline.standalone==='boolean'&&typeof baseline.onlineSignal==='boolean'&&validDiagnosticChecks(baseline.checks)&&(baseline.modelGeneration===undefined||validModelGeneration(baseline.modelGeneration));
}
function validSavedDeviceTestReport(value:unknown):value is SavedDeviceDiagnosticReport{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const item=value as Record<string,unknown>;
 const strings=['appBuild','bundle','platform','userAgent'];
  return item.schema===1&&typeof item.createdAt==='string'&&Array.isArray(item.checks)&&item.checks.length<=30&&item.checks.every(entry=>!!entry&&typeof entry==='object'&&!Array.isArray(entry))&&strings.every(key=>!(key in item)||typeof item[key]==='string'&&(item[key] as string).length<=2000)&&(!('standalone' in item)||typeof item.standalone==='boolean')&&(!('connectionMode' in item)||item.connectionMode==='offline'||item.connectionMode==='online')&&(!('onlineSignal' in item)||typeof item.onlineSignal==='boolean')&&(!('manualSteps' in item)||Array.isArray(item.manualSteps)&&item.manualSteps.length<=40&&item.manualSteps.every(step=>typeof step==='string'&&step.length<=2000))&&(!('scope' in item)||Array.isArray(item.scope)&&item.scope.length<=40&&item.scope.every(entry=>typeof entry==='string'&&entry.length<=2000))&&(!('deviceTestMode' in item)||typeof item.deviceTestMode==='string'&&['app','offline-readiness','storage-health','runtime-support','model-readiness','quick','performance','full-cycle'].includes(item.deviceTestMode))&&(!('webgpu' in item)||validWebGpuDiagnostic(item.webgpu))&&(!('wasmThreads' in item)||validWasmThreadsDiagnostic(item.wasmThreads))&&(!('hardware' in item)||validHardwareDiagnostic(item.hardware))&&(!('selectedModel' in item)||validSelectedModelDiagnostic(item.selectedModel))&&(!('offlineRestart' in item)||validOfflineRestartSummary(item.offlineRestart))&&(!('modelGeneration' in item)||validModelGeneration(item.modelGeneration));
}

/** Decode the stable schema-1 storage format, including fields absent in older records. */
export function parseSavedDeviceTestReport(report:string):SavedDeviceDiagnosticReport|null{
 if(report.length>40000)return null;
 try{const value=JSON.parse(report);return validSavedDeviceTestReport(value)?value:null;}catch{return null;}
}

/** Restart completion needs the complete current producer shape, not a legacy partial record. */
export function isCurrentDeviceTestReport(value:SavedDeviceDiagnosticReport):value is DeviceDiagnosticReport{
 return typeof value.appBuild==='string'&&typeof value.bundle==='string'&&typeof value.platform==='string'&&typeof value.userAgent==='string'&&typeof value.standalone==='boolean'&&(value.connectionMode==='online'||value.connectionMode==='offline')&&typeof value.onlineSignal==='boolean'&&validDiagnosticChecks(value.checks)&&validWebGpuDiagnostic(value.webgpu)&&validWasmThreadsDiagnostic(value.wasmThreads)&&Array.isArray(value.manualSteps)&&value.manualSteps.length<=40&&value.manualSteps.every(step=>typeof step==='string'&&step.length<=2000)&&Array.isArray(value.scope)&&value.scope.length<=40&&value.scope.every(entry=>typeof entry==='string'&&entry.length<=2000);
}

export function readSavedDeviceTestReport(storage:Pick<Storage,'getItem'>):SavedDeviceDiagnosticReport|null{
 try{const report=storage.getItem(savedReportKey);return report===null?null:parseSavedDeviceTestReport(report);}catch{return null;}
}
export function writeSavedDeviceTestReport(storage:Pick<Storage,'setItem'>,report:unknown):SavedDeviceDiagnosticReport{
 if(!validSavedDeviceTestReport(report))throw Error('Invalid device test report');
 const serialized=JSON.stringify(report,null,2);
 if(serialized.length>40000)throw Error('Device test report is too large');
 const saved=parseSavedDeviceTestReport(serialized);
 if(!saved)throw Error('Invalid device test report');
 storage.setItem(savedReportKey,serialized);return saved;
}
export function clearSavedDeviceTestReport(storage:Pick<Storage,'removeItem'>){storage.removeItem(savedReportKey);}
