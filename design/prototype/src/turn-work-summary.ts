import type {ActivityRecord} from './activity-contract.ts';
import {addMeasurement as add,addRuntimeWork} from './inference-measurements.ts';
import type {RuntimeWorkTotals} from './inference-measurements-contract.ts';
import {isRuntimeExecutionBackend,isRuntimeGpuFallbackReason,safeRuntimeGenerationProgress,type RuntimeExecutionBackend,type RuntimeGenerationProgress,type RuntimeGpuFallbackReason} from './runtime-metrics-contract.ts';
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
 let measuredModelCalls=0,decisionChecks=0,promptTokens:number|undefined,lastCountedPromptTokens:number|undefined,lastGenerationProgress:RuntimeGenerationProgress|undefined,outputTokens:number|undefined,tokenCountMs:number|undefined,generationMs:number|undefined,decisionElapsedMs:number|undefined,measuredToolCalls=0,toolElapsedMs:number|undefined,executionBackend:RuntimeExecutionBackend|'mixed'|undefined,gpuFallbackReason:RuntimeGpuFallbackReason|'mixed'|undefined,runtimeObservedGpuLayers:number|undefined,runtimeObservedGpuTotalLayers:number|undefined,gpuLayerConflict=false;
 const observeExecution=(metrics:Record<string,unknown>|undefined)=>{
  const backend=metrics?.executionBackend;
  if(isRuntimeExecutionBackend(backend)||backend==='mixed')executionBackend=executionBackend&&executionBackend!==backend?'mixed':executionBackend==='mixed'?'mixed':backend;
  const fallback=metrics?.gpuFallbackReason;
  if(isRuntimeGpuFallbackReason(fallback)||fallback==='mixed')gpuFallbackReason=gpuFallbackReason&&gpuFallbackReason!==fallback?'mixed':gpuFallbackReason==='mixed'?'mixed':fallback;
  const layers=metrics?.runtimeObservedGpuLayers,totalLayers=metrics?.runtimeObservedGpuTotalLayers;
  if(layers===null||totalLayers===null)gpuLayerConflict=true;
  if(Number.isSafeInteger(layers)&&Number.isSafeInteger(totalLayers)&&Number(layers)>=1&&Number(totalLayers)>=Number(layers)&&Number(totalLayers)<=1024){
   if(runtimeObservedGpuLayers===undefined){runtimeObservedGpuLayers=Number(layers);runtimeObservedGpuTotalLayers=Number(totalLayers);}
   else if(runtimeObservedGpuLayers!==layers||runtimeObservedGpuTotalLayers!==totalLayers)gpuLayerConflict=true;
  }
 };
 for(const activity of activities){
  if(activity.tool==='model.load'&&activity.status!=='running'){
   observeExecution(record(record(activity.output)?.metrics));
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
   observeExecution(inference);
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
 if(!measuredModelCalls&&!decisionChecks&&!measuredToolCalls&&tokenCountMs===undefined&&!executionBackend&&lastCountedPromptTokens===undefined&&!lastGenerationProgress&&!Object.keys(work).length)return null;
 return {measuredModelCalls,decisionChecks,...(promptTokens!==undefined?{promptTokens}:{}),...(lastCountedPromptTokens!==undefined?{lastCountedPromptTokens}:{}),...(lastGenerationProgress?{lastGenerationProgress}:{}),...(outputTokens!==undefined?{outputTokens}:{}),...work,...(tokenCountMs!==undefined?{tokenCountMs}:{}),...(generationMs!==undefined?{generationMs}:{}),...(decisionElapsedMs!==undefined?{decisionElapsedMs}:{}),measuredToolCalls,...(toolElapsedMs!==undefined?{toolElapsedMs}:{}),...(executionBackend?{executionBackend}:{}),...(executionBackend==='mixed'?{}:gpuFallbackReason?{gpuFallbackReason}:{}),...(!gpuLayerConflict&&executionBackend==='webgpu'&&runtimeObservedGpuLayers!==undefined?{runtimeObservedGpuLayers,runtimeObservedGpuTotalLayers}: {})};
}
