import type {TextEngine} from './text-inference-contract.ts';
import {safeRuntimeMetrics,type RuntimeGenerationMetrics} from './runtime-metrics-contract.ts';

export const MAX_TURN_GENERATION_TOKENS=131_072;
export const MAX_TURN_GENERATION_MS=3_600_000;
export class TurnInferenceBudgetError extends Error{
 readonly code='generation_budget_exhausted';
 readonly cause:'tokens'|'time';
 readonly runtimeMetrics?:RuntimeGenerationMetrics;
 constructor(cause:'tokens'|'time',runtimeMetrics?:unknown){
  super(cause==='tokens'?'Generation token budget reached':'Generation time budget reached');
  this.name='TurnInferenceBudgetError';this.cause=cause;this.runtimeMetrics=safeRuntimeMetrics(runtimeMetrics);
 }
}
export type TurnInferenceBudget={
 readonly generatedTokens:number;
 readonly generationMs:number;
 wrap(engine:TextEngine):TextEngine;
};
type BudgetTimers={set:(callback:()=>void,delay:number)=>unknown;clear:(handle:unknown)=>void};

/** Share one optional generation budget across every text-engine stage of a Send.
 * Null keeps the historical unlimited profile behavior. When a runtime omits
 * token usage, its requested output allowance is charged conservatively.
 */
export function createTurnInferenceBudget(options:{maxGenerationTokens:number|null;maxGenerationMs:number|null;now?:()=>number;timers?:BudgetTimers}):TurnInferenceBudget{
 const {maxGenerationTokens,maxGenerationMs}=options,now=options.now??(()=>performance.now());
 const timers=options.timers??{set:(callback:()=>void,delay:number)=>setTimeout(callback,delay),clear:(handle:unknown)=>clearTimeout(handle as ReturnType<typeof setTimeout>)};
 if(maxGenerationTokens!==null&&(!Number.isSafeInteger(maxGenerationTokens)||maxGenerationTokens<256||maxGenerationTokens>MAX_TURN_GENERATION_TOKENS)||maxGenerationMs!==null&&(!Number.isSafeInteger(maxGenerationMs)||maxGenerationMs<1_000||maxGenerationMs>MAX_TURN_GENERATION_MS))throw Error('Invalid generation budget');
 let generatedTokens=0,generationMs=0,expired=false,activeGeneration:symbol|undefined;
 const check=()=>{if(expired||maxGenerationMs!==null&&generationMs>=maxGenerationMs)throw new TurnInferenceBudgetError('time');if(maxGenerationTokens!==null&&generatedTokens>=maxGenerationTokens)throw new TurnInferenceBudgetError('tokens');};
 const timeExceeded=()=>expired||maxGenerationMs!==null&&generationMs>maxGenerationMs;
 const budget:TurnInferenceBudget={
  get generatedTokens(){return generatedTokens;},get generationMs(){return generationMs;},
  wrap(engine){
   return new Proxy(engine,{get(target,key){
    if(key==='pin')return ()=>budget.wrap(target.pin?.()??target);
    if(key==='generate')return async(messages:any[],maxTokens=256,format?:Parameters<TextEngine['generate']>[2],onPreview?:Parameters<TextEngine['generate']>[3],onProgress?:Parameters<TextEngine['generate']>[4])=>{
    check();
    // All pinned/model views share one sequential generation slot. Otherwise
    // concurrent calls reserve the same remaining budget and overwrite timers.
    if(activeGeneration)throw Error('Generation already running');
    const remaining=maxGenerationTokens===null?maxTokens:Math.min(maxTokens,maxGenerationTokens-generatedTokens);
    if(!Number.isSafeInteger(remaining)||remaining<1)throw new TurnInferenceBudgetError('tokens');
    const started=now(),remainingMs=maxGenerationMs===null?undefined:maxGenerationMs-generationMs;
    if(remainingMs!==undefined&&remainingMs<=0)throw new TurnInferenceBudgetError('time');
    const generation=Symbol();
    activeGeneration=generation;
    const acceptsUpdate=()=>activeGeneration===generation&&!expired&&(remainingMs===undefined||now()-started<=remainingMs);
    let elapsedRecorded=false,tokensRecorded=false,timer:unknown,latestRuntimeMetrics:RuntimeGenerationMetrics|undefined;
    // Stream and terminal snapshots are cumulative and may each omit fields.
    const remember=(value:unknown)=>{
     const metrics=safeRuntimeMetrics(value);
     if(metrics)latestRuntimeMetrics={...latestRuntimeMetrics,...metrics};
    };
    try{
     if(remainingMs!==undefined)timer=timers.set(()=>{if(activeGeneration!==generation)return;expired=true;try{
      // Stop may return a promise (e.g. a worker-disposal handshake). A rejected
      // best-effort stop must not become an unhandled rejection; the timed-out
      // generation still rejects with its authoritative budget error.
      void Promise.resolve((target as TextEngine&{stop?:()=>void|Promise<void>}).stop?.()).catch(()=>{});
     }catch{/* A synchronous stop failure cannot override the timeout. */}},remainingMs);
     const result=await target.generate(messages,remaining,format,
      onPreview?preview=>{if(acceptsUpdate())onPreview(preview);}:undefined,
      progress=>{
       if(!acceptsUpdate())return;
       remember(progress?.runtimeMetrics);
       onProgress?.(progress);
      });
     generationMs+=Math.max(0,now()-started);elapsedRecorded=true;
     const used=result.outputTokens??remaining;if(!Number.isSafeInteger(used)||used<0)throw Error('Invalid generated token count');generatedTokens+=used;tokensRecorded=true;
     const exceeded=timeExceeded()?'time':maxGenerationTokens!==null&&generatedTokens>maxGenerationTokens?'tokens':undefined;
     if(exceeded){
      remember(result.metrics);
      remember({outputTokens:result.outputTokens});
      throw new TurnInferenceBudgetError(exceeded,latestRuntimeMetrics);
     }
     return {...result,outputTokenLimit:remaining};
    }catch(error){
     if(!elapsedRecorded)generationMs+=Math.max(0,now()-started);
     // A failed attempt still consumed compute. If token usage was not returned,
     // reserve the requested allowance so a retry cannot evade the cap.
     if(!tokensRecorded)generatedTokens+=remaining;
     if(!tokensRecorded&&timeExceeded()){
      if(error instanceof TurnInferenceBudgetError)remember(error.runtimeMetrics);
      throw new TurnInferenceBudgetError('time',latestRuntimeMetrics);
     }
     throw error;
    }finally{activeGeneration=undefined;if(timer!==undefined)timers.clear(timer);}
    };
    const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
   }});
  },
 };
 return budget;
}
