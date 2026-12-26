import type {ActivityRecord} from './activity-contract.ts';
import {addMeasurement as add,addRuntimeExecution,addRuntimeWork} from './inference-measurements.ts';
import type {RuntimeExecutionTotals,RuntimeWorkTotals} from './inference-measurements-contract.ts';
import {safeRuntimeGenerationProgress,type RuntimeExecutionBackend,type RuntimeGenerationProgress,type RuntimeGpuFallbackReason} from './runtime-metrics-contract.ts';
import {builtinToolIds} from './tools/builtin-tools.ts';

type LoadTotals={attempts:number;succeeded:number;elapsedMs:number};
type LoadWork={textLoads?:LoadTotals;decisionLoads?:LoadTotals;priorUnloads?:{count:number;elapsedMs:number}};
export type TurnWorkSummary=RuntimeWorkTotals&LoadWork&{
 measuredModelCalls:number;
 decisionChecks:number;
 promptTokens?:number;
 lastCountedPromptTokens?:number;
 lastGenerationProgress?:RuntimeGenerationProgress;
 outputTokens?:number;
 tokenCountMs?:number;
 generationMs?:number;
 decisionElapsedMs?:number;
 measuredToolCalls:number;
 toolElapsedMs?:number;
 executionBackend?:RuntimeExecutionBackend|'mixed';
 gpuFallbackReason?:RuntimeGpuFallbackReason|'mixed';
 runtimeObservedGpuLayers?:number;
 runtimeObservedGpuTotalLayers?:number;
};

function finiteCounter(value:unknown):value is number{
 return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=Number.MAX_SAFE_INTEGER;
}
function record(value:unknown):Record<string,unknown>|undefined{
 return !!value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:undefined;
}
function receiptMs(activity:ActivityRecord){
 if(activity.status==='running'||!activity.finishedAt)return;
 const elapsed=Date.parse(activity.finishedAt)-Date.parse(activity.startedAt);
 return finiteCounter(elapsed)?elapsed:undefined;
}

function recordLoad(work:LoadWork,activity:ActivityRecord){
 const elapsed=receiptMs(activity);
 if(elapsed===undefined)return;
 const key=activity.tool==='model.load'?'textLoads':'decisionLoads';
 const loads=work[key]??={attempts:0,succeeded:0,elapsedMs:0};
 loads.attempts++;
 if(activity.status==='succeeded')loads.succeeded++;
 loads.elapsedMs=add(loads.elapsedMs,elapsed)??loads.elapsedMs;
 // Unload precedes the load receipt. Never infer it from a change of role:
 // D1 may already have retired its worker after classification.
 const prior=record(activity.input)?.priorModelUnloadMs;
 if(finiteCounter(prior)){
  const unloads=work.priorUnloads??={count:0,elapsedMs:0};
  unloads.count++;
  unloads.elapsedMs=add(unloads.elapsedMs,prior)??unloads.elapsedMs;
 }
}
function isAgentTool(tool:string){
 return builtinToolIds.includes(tool as typeof builtinToolIds[number])||tool==='tools.search'||tool==='tools.read-skill'||/^user\.[a-z][a-z0-9-]{0,47}$/.test(tool);
}

/** Read-only rollup of measured model and registered-tool work from turn receipts. */
export function summarizeTurnWork(activities:readonly ActivityRecord[]):TurnWorkSummary|null{
 const work:RuntimeWorkTotals={},loads:LoadWork={};
 let measuredModelCalls=0,decisionChecks=0,promptTokens:number|undefined,lastCountedPromptTokens:number|undefined,lastGenerationProgress:RuntimeGenerationProgress|undefined,outputTokens:number|undefined,tokenCountMs:number|undefined,generationMs:number|undefined,decisionElapsedMs:number|undefined,measuredToolCalls=0,toolElapsedMs:number|undefined;
 const route:RuntimeExecutionTotals={};
 for(const activity of activities){
  if(activity.tool==='model.load'||activity.tool==='decision.load'){
   recordLoad(loads,activity);
   if(activity.tool==='model.load'&&activity.status!=='running')addRuntimeExecution(route,record(record(activity.output)?.metrics));
   continue;
  }
  if(activity.tool==='dialogue.plan'||activity.tool==='knowledge.answer'||activity.tool==='dialogue.compact'||activity.tool==='text.inspect'||activity.tool==='schedule.propose'||activity.tool==='memory.propose_correction'){
   const inference=record(record(activity.output)?.inference);
   if(activity.status==='running'){
    lastGenerationProgress=safeRuntimeGenerationProgress(inference?.lastGenerationProgress);
    continue;
   }
   if(!inference)continue;
   // Successful activity does not prove that a model call happened: some
   // plans are application-selected, and historical/custom receipts may omit
   // this metric. Count only an explicit measured value.
   const recordedCalls=inference.measuredModelCalls;
   if(finiteCounter(recordedCalls)&&Number.isSafeInteger(recordedCalls))measuredModelCalls=add(measuredModelCalls,recordedCalls,true)??measuredModelCalls;
   promptTokens=add(promptTokens,inference.promptTokens,true);
   if(Object.hasOwn(inference,'lastCountedPromptTokens'))lastCountedPromptTokens=finiteCounter(inference.lastCountedPromptTokens)&&Number.isSafeInteger(inference.lastCountedPromptTokens)?inference.lastCountedPromptTokens:undefined;
   if(finiteCounter(recordedCalls)&&Number.isSafeInteger(recordedCalls)&&recordedCalls>0)lastGenerationProgress=safeRuntimeGenerationProgress(inference.lastGenerationProgress);
   outputTokens=add(outputTokens,inference.outputTokens,true);
   addRuntimeWork(work,inference);
   tokenCountMs=add(tokenCountMs,inference.countMs);
   generationMs=add(generationMs,inference.generationWallMs);
   addRuntimeExecution(route,inference);
   continue;
  }
  const elapsed=receiptMs(activity);
  if(elapsed===undefined)continue;
  if(activity.tool==='decision.classify'){
   decisionChecks++;
   decisionElapsedMs=add(decisionElapsedMs,elapsed);
  }else if(isAgentTool(activity.tool)){
   measuredToolCalls++;
   toolElapsedMs=add(toolElapsedMs,elapsed);
  }
 }
 const {executionBackend,gpuFallbackReason,runtimeObservedGpuLayers,runtimeObservedGpuTotalLayers}=route;
 if(!loads.textLoads&&!loads.decisionLoads&&!measuredModelCalls&&!decisionChecks&&!measuredToolCalls&&tokenCountMs===undefined&&!executionBackend&&lastCountedPromptTokens===undefined&&!lastGenerationProgress&&!Object.keys(work).length)return null;
 return {...loads,measuredModelCalls,decisionChecks,...(promptTokens!==undefined?{promptTokens}:{}),...(lastCountedPromptTokens!==undefined?{lastCountedPromptTokens}:{}),...(lastGenerationProgress?{lastGenerationProgress}:{}),...(outputTokens!==undefined?{outputTokens}:{}),...work,...(tokenCountMs!==undefined?{tokenCountMs}:{}),...(generationMs!==undefined?{generationMs}:{}),...(decisionElapsedMs!==undefined?{decisionElapsedMs}:{}),measuredToolCalls,...(toolElapsedMs!==undefined?{toolElapsedMs}:{}),...(executionBackend?{executionBackend}:{}),...(executionBackend==='mixed'?{}:gpuFallbackReason?{gpuFallbackReason}:{}),...(executionBackend==='webgpu'&&runtimeObservedGpuLayers!=null&&runtimeObservedGpuTotalLayers!=null?{runtimeObservedGpuLayers,runtimeObservedGpuTotalLayers}: {})};
}
