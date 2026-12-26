import type {ActivityRecord} from './activity-contract.ts';
import {addMeasurement as add,addRuntimeExecution,addRuntimeWork} from './inference-measurements.ts';
import type {RuntimeExecutionTotals,RuntimeWorkTotals} from './inference-measurements-contract.ts';
import {safeRuntimeGenerationProgress,type RuntimeExecutionBackend,type RuntimeGenerationProgress,type RuntimeGpuFallbackReason} from './runtime-metrics-contract.ts';
import {builtinToolIds} from './tools/builtin-tools.ts';

export type TurnWorkSummary=RuntimeWorkTotals&{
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
function isAgentTool(tool:string){
 return builtinToolIds.includes(tool as typeof builtinToolIds[number])||tool==='tools.search'||tool==='tools.read-skill'||/^user\.[a-z][a-z0-9-]{0,47}$/.test(tool);
}

/** Read-only rollup of measured model and registered-tool work from turn receipts. */
export function summarizeTurnWork(activities:readonly ActivityRecord[]):TurnWorkSummary|null{
 const work:RuntimeWorkTotals={};
 let measuredModelCalls=0,decisionChecks=0,promptTokens:number|undefined,lastCountedPromptTokens:number|undefined,lastGenerationProgress:RuntimeGenerationProgress|undefined,outputTokens:number|undefined,tokenCountMs:number|undefined,generationMs:number|undefined,decisionElapsedMs:number|undefined,measuredToolCalls=0,toolElapsedMs:number|undefined;
 const route:RuntimeExecutionTotals={};
 for(const activity of activities){
  if(activity.tool==='model.load'&&activity.status!=='running'){
   addRuntimeExecution(route,record(record(activity.output)?.metrics));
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
  if(activity.tool==='decision.classify'&&activity.status!=='running'&&activity.finishedAt){
   const started=Date.parse(activity.startedAt),finished=Date.parse(activity.finishedAt),elapsed=finished-started;
   if(Number.isFinite(elapsed)&&elapsed>=0&&elapsed<=Number.MAX_SAFE_INTEGER){decisionChecks++;decisionElapsedMs=add(decisionElapsedMs,elapsed);}
   continue;
  }
  if(!isAgentTool(activity.tool)||!activity.finishedAt)continue;
  const started=Date.parse(activity.startedAt),finished=Date.parse(activity.finishedAt),elapsed=finished-started;
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>Number.MAX_SAFE_INTEGER)continue;
  measuredToolCalls++;
  toolElapsedMs=add(toolElapsedMs,elapsed);
 }
 const {executionBackend,gpuFallbackReason,runtimeObservedGpuLayers,runtimeObservedGpuTotalLayers}=route;
 if(!measuredModelCalls&&!decisionChecks&&!measuredToolCalls&&tokenCountMs===undefined&&!executionBackend&&lastCountedPromptTokens===undefined&&!lastGenerationProgress&&!Object.keys(work).length)return null;
 return {measuredModelCalls,decisionChecks,...(promptTokens!==undefined?{promptTokens}:{}),...(lastCountedPromptTokens!==undefined?{lastCountedPromptTokens}:{}),...(lastGenerationProgress?{lastGenerationProgress}:{}),...(outputTokens!==undefined?{outputTokens}:{}),...work,...(tokenCountMs!==undefined?{tokenCountMs}:{}),...(generationMs!==undefined?{generationMs}:{}),...(decisionElapsedMs!==undefined?{decisionElapsedMs}:{}),measuredToolCalls,...(toolElapsedMs!==undefined?{toolElapsedMs}:{}),...(executionBackend?{executionBackend}:{}),...(executionBackend==='mixed'?{}:gpuFallbackReason?{gpuFallbackReason}:{}),...(executionBackend==='webgpu'&&runtimeObservedGpuLayers!=null&&runtimeObservedGpuTotalLayers!=null?{runtimeObservedGpuLayers,runtimeObservedGpuTotalLayers}: {})};
}
