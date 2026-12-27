import {checkTextStorageStatus} from './text-inference.ts';
import type {TextRuntime} from './text-inference-contract.ts';
import {safeRuntimeLoadMetrics} from './runtime-metrics-contract.ts';
import {releaseIdleInference,type ResidentModel as Resident,type PriorModelUnload} from './inference-ownership.ts';
import {runtimeRoleForModelEngine,type ProductRuntimeRole} from './product-runtime-assets.ts';
import {ModelPreparationRequired} from './execution-result.ts';

type LoadStep<T>=(work:()=>Promise<T>,previous?:PriorModelUnload)=>Promise<unknown>;
type Text=TextRuntime&Resident;
type Decision=Resident&{readonly enabled:boolean;readonly ready:boolean;load:()=>Promise<unknown>};
/** Shared acquisition policy. Existing engine clients retain leases and Worker ownership.
 * Automatic execution can only verify local assets. Explicit Load may prepare runtime
 * assets when its caller supplies the user's existing download permission.
 */
export function createModelExecutionManager<D extends Decision>(ports:{text:Text;decision:D;ensureRuntime:(role:ProductRuntimeRole,allowNetwork:boolean)=>Promise<void>}){
 const requireText=(model:string|undefined)=>{
  if(!model)throw new ModelPreparationRequired('model-selection','Model not configured · Settings');
  checkTextStorageStatus(ports.text.assets,model);
  if(!ports.text.assets[model]?.filesPresent)throw new ModelPreparationRequired('model-files','Model not prepared · Settings');
  return model;
 };
 const ensureTextAvailable=async(model:string|undefined,check:()=>void)=>{
  try{return requireText(model);}catch(error){
   if(!(error instanceof ModelPreparationRequired)||error.reason!=='model-files'||!model||!ports.text.refreshStatus)throw error;
   // A reload may leave the first in-memory asset snapshot stale. Recheck local
   // status once before reporting that already-prepared model files are missing.
   await ports.text.refreshStatus();check();return requireText(model);
  }
 };
 const ensureTextRuntime=async(selected:string,allowNetwork:boolean)=>{
  const role=runtimeRoleForModelEngine((ports.text.manifest.models.find(item=>item.id===selected) as {engine?:string}|undefined)?.engine);
  if(role)await ports.ensureRuntime(role,allowNetwork);
 };
 const loadText=async(model:string|undefined,check:()=>void,options:{allowNetwork?:boolean}={},runtimeReady=false)=>{
  check();const selected=await ensureTextAvailable(model,check);
  if(!runtimeReady)await ensureTextRuntime(selected,options.allowNetwork===true);
  check();const metrics=safeRuntimeLoadMetrics(await ports.text.load(selected));check();if(ports.text.loaded!==selected)throw Error('Text model did not load');return {loaded:selected,...(metrics?{metrics}:{})};
 };
 return {
  async loadText(model:string|undefined,check:()=>void,options:{allowNetwork?:boolean}={}){
   check();const selected=requireText(model);await ensureTextRuntime(selected,options.allowNetwork===true);check();requireText(selected);
   await releaseIdleInference([ports.decision],check);return loadText(selected,check,options,true);
  },
  async text(model:string|undefined,check:()=>void,load:LoadStep<{loaded:string}>=work=>work()):Promise<TextRuntime>{
   let runtimeReady=false;
   check();if(!model||ports.text.loaded!==model)await ensureTextAvailable(model,check);
   if(model&&ports.text.loaded!==model){await ensureTextRuntime(model,false);runtimeReady=true;check();requireText(model);}
   const previous=await releaseIdleInference([ports.decision],check);check();
   if(ports.text.loaded!==model)await load(()=>loadText(model,check,{},runtimeReady),previous);
   check();return ports.text.pin?.()??ports.text;
  },
  async decision(check:()=>void,load:LoadStep<unknown>=work=>work()):Promise<D>{
   check();if(!ports.decision.enabled||!ports.decision.ready)throw new ModelPreparationRequired('decision-files','Decision model not prepared · Settings');
   if(!ports.decision.loaded){await ports.ensureRuntime('decision',false);check();if(!ports.decision.enabled||!ports.decision.ready)throw new ModelPreparationRequired('decision-files','Decision model not prepared · Settings');}
   const previous=await releaseIdleInference([ports.text],check);check();
   if(!ports.decision.loaded)await load(async()=>{check();const result=await ports.decision.load();check();if(!result||typeof result!=='object'||(result as {loaded?:unknown}).loaded!==true||!ports.decision.loaded)throw Error('Decision model did not load');return result;},previous);
   check();return ports.decision;
  },
  async releaseForReader(check:()=>void){await releaseIdleInference([ports.text,ports.decision],check);},
 };
}
