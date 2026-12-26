import type {GenerationFormat,GenerationResult} from './text-inference-contract.ts';
import type {RuntimeGenerationMetrics,RuntimeLoadMetrics} from './runtime-metrics-contract.ts';
import type {DeviceDiagnosticReport,DeviceModelTestMode} from './device-test-contract.ts';
import {deviceModelTestFailureType,deviceModelTestProfile,deviceWarmModelTestProfile,prepareFullCycleAssets,validateDeviceModelTest,type DeviceModelTestFailureStage} from './device-model-test.ts';
import {productRuntimeProgressLabel,shouldAcquireRuntimeAfterVerification,type ProductRuntimeProgress,type ProductRuntimeRole,type ProductRuntimeResult} from './product-runtime-assets.ts';

type ModelIdentity={revision:string;runtimeRevision:string;engine?:string;quantization?:string};
type DeviceModelDescriptor={contextTokens?:number;bytes?:number};
type DeviceModelRuntime={
 runExclusive<T>(run:()=>Promise<T>):Promise<T>;
 prepare(model:string,force:boolean):Promise<unknown>;
 verify(model:string):Promise<void>;
 refreshStatus(model:string):Promise<boolean>;
 ensureProductRuntime(role:ProductRuntimeRole,force:boolean,onProgress?:(value:ProductRuntimeProgress)=>void,onResult?:(value:ProductRuntimeResult)=>void,signal?:AbortSignal):Promise<unknown>;
 load(model:string,contextTokens?:number):Promise<RuntimeLoadMetrics|void>;
 unload():Promise<void>;
 count(messages:unknown[],format:GenerationFormat):Promise<{prompt_tokens:number}>;
 generate(messages:unknown[],maxTokens:number,format:GenerationFormat,onFirstText?:()=>void):Promise<GenerationResult>;
};

export type DeviceModelTestRunInput={
 model:string;
 mode:DeviceModelTestMode;
 runStartedAt:number;
 customModel:boolean;
 filesPresentAtStart:boolean;
 loadedAtStart:boolean;
 decisionLoaded:boolean;
 busy:boolean;
 downloads:boolean;
 online:boolean;
 role:ProductRuntimeRole|null;
 descriptor:DeviceModelDescriptor;
 identity:ModelIdentity;
 runtime:DeviceModelRuntime;
 baseReport?:DeviceDiagnosticReport;
 collectReport:()=>Promise<DeviceDiagnosticReport>;
 saveReport:(report:DeviceDiagnosticReport)=>Promise<void>;
 setStage:(stage:string)=>void;
 setAssetAction:(action:'model.load'|null)=>void;
 setContextTokens:(tokens:number|undefined)=>void;
 setDiagnosticBuild:(build:string)=>void;
 toast:(message:string)=>void;
 onStart:(controller:AbortController,stage:string)=>void;
 onFinish:()=>void;
 now?:()=>number;
};

/** Execute one selected-model diagnostic without owning UI state or local storage. */
export async function executeDeviceModelTest(input:DeviceModelTestRunInput):Promise<DeviceDiagnosticReport|null>{
 const {model,mode,runtime}=input;
 if(input.decisionLoaded){input.toast('Unload the Decision model before testing the selected Text model');return null;}
 if(!input.filesPresentAtStart&&mode!=='full-cycle'){input.toast('Prepare the selected model before testing it');return null;}
 if(input.busy){input.toast('Wait for current work to finish');return null;}

 const fullCycle=mode==='full-cycle',profile=deviceModelTestProfile(mode),warmProfile=fullCycle?deviceWarmModelTestProfile():null;
 const controller=new AbortController(),signal=controller.signal;
 input.onStart(controller,fullCycle?'Checking model files…':'Loading selected model…');
 let loadMetrics:RuntimeLoadMetrics|undefined,inputTokens:number|undefined,residentLoaded=input.loadedAtStart,loadedByTest=false,loadDurationMs=0,durationMs=0,outputTokens:number|undefined,answerCharacters=0,runtimeMetrics:RuntimeGenerationMetrics|undefined;
 let assetState:'reused'|'prepared'|'not-run'='not-run',preparationDurationMs=0,downloadedBytes:number|undefined,expectedModelBytes:number|undefined,runtimePreparationDurationMs=0,runtimeBytesRead:number|undefined,runtimeDownloadedBytes:number|undefined,modelStartToFirstTextMs:number|undefined,warmDurationMs:number|undefined,warmOutputTokens:number|undefined,warmTokensPerSecond:number|undefined,warmRuntimeMetrics:RuntimeGenerationMetrics|undefined,testContextTokens:number|undefined;
 let failure:unknown=null,failureStage:DeviceModelTestFailureStage='runtime-setup',stage:DeviceModelTestFailureStage='runtime-setup';

 try{
  await runtime.runExclusive(async()=>{
   try{
    if(fullCycle){
     if(Number.isSafeInteger(input.descriptor.bytes)&&input.descriptor.bytes!>0)expectedModelBytes=input.descriptor.bytes;
     if(residentLoaded){input.setStage('Unloading current model…');await runtime.unload();residentLoaded=false;}
     await prepareFullCycleAssets(async()=>{
      stage='model-preparation';const started=(input.now??performance.now.bind(performance))();
      try{
       if(!input.filesPresentAtStart){
        if(input.customModel)throw Error('Import the custom model files before running the full test');
        if(!input.downloads)throw Object.assign(Error('Downloads are Off'),{code:'downloads-off'});
        if(!input.online)throw Object.assign(Error('Browser reports Offline'),{code:'offline-signal'});
        input.setStage('Downloading and verifying model…');
        const result=await runtime.prepare(model,true),value=result&&typeof result==='object'?result as Record<string,any>:{},preparation=value.preparation&&typeof value.preparation==='object'?value.preparation:value;
        if(Number.isSafeInteger(preparation.downloadedBytes)&&preparation.downloadedBytes>=0)downloadedBytes=preparation.downloadedBytes;
        assetState='prepared';
       }else{input.setStage('Verifying prepared model…');await runtime.verify(model);assetState='reused';downloadedBytes=0;}
      }finally{preparationDurationMs=Math.round((input.now??performance.now.bind(performance))()-started);}
      if(!await runtime.refreshStatus(model))throw Object.assign(Error('Model files are not ready after preparation'),{code:'model-files-not-ready'});
      return true;
     },async()=>{
      if(!input.role)return true;
      stage='runtime-setup';const started=(input.now??performance.now.bind(performance))(),progress=(value:ProductRuntimeProgress)=>{runtimeBytesRead=value.bytes;input.setStage(productRuntimeProgressLabel(value));},received=(value:ProductRuntimeResult)=>{runtimeBytesRead=value.bytes;runtimeDownloadedBytes=value.downloadedBytes;};
      input.setStage('Checking runtime…');
      try{
       runtimeBytesRead=undefined;
       try{await runtime.ensureProductRuntime(input.role,false,progress,received,signal);}
       catch(error){
        if(!shouldAcquireRuntimeAfterVerification(error,input.downloads,input.online))throw error;
        runtimeBytesRead=undefined;input.setStage('Preparing runtime…');
        await runtime.ensureProductRuntime(input.role,true,progress,received,signal);
       }
      }finally{runtimePreparationDurationMs=Math.round((input.now??performance.now.bind(performance))()-started);}
      return true;
     });
    }

    if(!residentLoaded){
     stage='runtime-setup';if(!fullCycle&&input.role)await runtime.ensureProductRuntime(input.role,false);
     stage='model-load';input.setStage('Loading model…');input.setAssetAction('model.load');const started=(input.now??performance.now.bind(performance))(),compactContext=input.identity.engine==='wllama-lfm3'&&Number.isSafeInteger(input.descriptor.contextTokens)?Math.min(8192,input.descriptor.contextTokens!):undefined;
     testContextTokens=compactContext??input.descriptor.contextTokens;
     input.setContextTokens(testContextTokens);
     try{loadMetrics=(await runtime.load(model,compactContext))??undefined;loadedByTest=true;}
     finally{loadDurationMs=Math.round((input.now??performance.now.bind(performance))()-started);}
    }else{
     testContextTokens=input.descriptor.contextTokens;input.setContextTokens(testContextTokens);loadMetrics=(await runtime.load(model))??undefined;
    }

    stage='count';input.setStage('Preparing test input…');input.setAssetAction('model.load');inputTokens=(await runtime.count(profile.messages,profile.format)).prompt_tokens;
    stage='generation';input.setStage('Generating first answer…');const generationStarted=(input.now??performance.now.bind(performance))();
    const generated=await runtime.generate(profile.messages,profile.maxTokens,profile.format,()=>{if(modelStartToFirstTextMs===undefined)modelStartToFirstTextMs=Math.round((input.now??performance.now.bind(performance))()-input.runStartedAt);});
    durationMs=Math.round((input.now??performance.now.bind(performance))()-generationStarted);outputTokens=generated.outputTokens;runtimeMetrics=generated.metrics;
    stage='output-validation';answerCharacters=validateDeviceModelTest(mode,generated,profile.maxTokens);
    if(warmProfile){
     stage='warm-generation';input.setStage('Running warm sample…');const warmStarted=(input.now??performance.now.bind(performance))(),warm=await runtime.generate(warmProfile.messages,warmProfile.maxTokens,warmProfile.format);
     warmDurationMs=Math.round((input.now??performance.now.bind(performance))()-warmStarted);warmOutputTokens=warm.outputTokens;warmRuntimeMetrics=warm.metrics;validateDeviceModelTest('performance',warm,warmProfile.maxTokens);
     warmTokensPerSecond=warmDurationMs>0?Math.round((warm.outputTokens??0)*100000/warmDurationMs)/100:0;
    }
   }catch(error){
    failure=error;failureStage=stage;
    if(fullCycle&&error&&typeof error==='object'&&Number.isSafeInteger((error as {downloadedBytes?:unknown}).downloadedBytes)){const received=(error as {downloadedBytes:number}).downloadedBytes;if(stage==='runtime-setup')runtimeDownloadedBytes=received;else if(stage==='model-preparation')downloadedBytes=received;}
   }finally{
    if(loadedByTest){try{input.setStage('Closing test model…');input.setAssetAction('model.load');await runtime.unload();}catch(error){if(!failure){failure=error;failureStage='unload';}}}
    input.setAssetAction(null);
   }
  });
 }catch(error){if(!failure){failure=error;failureStage=stage;}}

 try{
  const report=input.baseReport??await input.collectReport(),failureType=failure?deviceModelTestFailureType(failure,failureStage):undefined,stopped=failureType==='stopped';
  const testContext=Number.isSafeInteger(testContextTokens)?testContextTokens:undefined;
  report.modelGeneration={
   status:failure?(stopped?'stopped':'fail'):'pass',testMode:mode,quantization:input.identity.quantization,workload:profile.workload,maxOutputTokens:profile.maxTokens,
   loadState:loadedByTest?'loaded-for-test':residentLoaded?'already-loaded':'not-loaded',
   ...(testContext!==undefined?{testContextTokens:testContext}:{}),
   ...(input.identity.engine==='wllama-lfm3'&&Number.isSafeInteger(input.descriptor.contextTokens)?{configuredContextTokens:input.descriptor.contextTokens}:{}),
   ...(fullCycle?{assetState,...(expectedModelBytes!==undefined?{expectedModelBytes}:{}),...(downloadedBytes!==undefined?{downloadedBytes}:{}),...(preparationDurationMs?{preparationDurationMs}:{}),...(runtimePreparationDurationMs?{runtimePreparationDurationMs}:{}),...(runtimeBytesRead!==undefined?{runtimeBytesRead}:{}),...(runtimeDownloadedBytes!==undefined?{runtimeDownloadedBytes}:{}),...(modelStartToFirstTextMs!==undefined?{modelStartToFirstTextMs}:{}),...(warmDurationMs!==undefined?{warmDurationMs}:{}),...(warmOutputTokens!==undefined?{warmOutputTokens}:{}),...(warmTokensPerSecond!==undefined?{warmTokensPerSecond}:{}),...(warmRuntimeMetrics?{warmRuntimeMetrics}:{})}:{}),
   ...(failure?{failureStage}:{}),...(inputTokens!==undefined?{inputTokens}:{}),model,modelRevision:input.identity.revision,runtimeRevision:input.identity.runtimeRevision,
   ...(loadDurationMs?{loadDurationMs}:{}),...(loadMetrics?{loadMetrics}:{}),...(durationMs?{durationMs}:{}),...(outputTokens!==undefined?{outputTokens,tokensPerSecond:durationMs>0?Math.round(outputTokens*100000/durationMs)/100:0}:{}),
   ...(answerCharacters?{answerCharacters}:{}),...(runtimeMetrics?{runtimeMetrics}:{}),...(failureType?{failureType}:{})
  };
  const selectedCheck=report.checks.find(check=>check.id==='selected-model');
  if(selectedCheck){selectedCheck.status=failure?(stopped?'warning':'fail'):'pass';selectedCheck.detail=failure?(stopped?`${model}: test stopped`:`${model}: test failed · ${report.modelGeneration.failureType}`):`${model}: local ${mode==='full-cycle'?'full-cycle':mode==='performance'?'timing':'structured'} test completed`;}
  report.scope.push(fullCycle?'Full-cycle sample covers model asset verification/preparation, runtime readiness, model load, first visible text, one bounded generation and one warm generation. Exact downloaded bytes are reported only when the selected adapter exposes them; expected model bytes are manifest metadata. Output text is discarded. One run is not a sustained, thermal or answer-quality test.':`One ${mode==='performance'?'bounded prose timing sample (up to 128 output tokens)':'short structured generation'} was run locally; output text was discarded and not saved. Prepared models are loaded from local assets only, and a model loaded by this test is unloaded afterward. Timings are a single sample, not a sustained benchmark.`);
  if(input.identity.engine==='wllama-lfm3')report.scope.push('When a device test loads an unloaded LFM3 model, it uses the lower of 8K and the selected model context to bound startup time; saved settings are unchanged. A model already loaded before the test is measured at its resident context. Both configured and effective test contexts are recorded.');
  input.setDiagnosticBuild(report.appBuild);await input.saveReport(report);
  input.toast(failure?(stopped?'Model test stopped':'Local generation test failed'):'Device and model test complete');
  return report;
 }catch(error){input.toast((error as Error).message||'Could not create model test report');return null;}
 finally{input.onFinish();}
}
