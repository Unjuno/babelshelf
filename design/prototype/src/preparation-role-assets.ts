import type {ProductRuntimeRole} from './product-runtime-assets.ts';
import type {PreparationRole} from './preparation-role-contract.ts';
import type {OcrLanguage} from './ocr-assets.ts';

export type PreparedRole=Exclude<PreparationRole,'text'>;

export type PreparationRoleRequest={
 role:PreparedRole;
 allowNetwork:boolean;
 runtimeReady?:boolean;
 files?:File[];
 searchModel?:string;
 ocrLanguage?:OcrLanguage;
 check:()=>void;
 setSearchController:(controller:AbortController|null)=>void;
 onSearchProgress:(value:string)=>void;
};

export type PreparationRoleServices={
 ensureRuntime:(role:ProductRuntimeRole,allowNetwork:boolean)=>Promise<unknown>;
 prepareSpeech:(allowNetwork:boolean)=>Promise<unknown>;
 prepareOcr:(allowNetwork:boolean,language:OcrLanguage)=>Promise<unknown>;
 prepareDecision:(allowNetwork:boolean,files?:File[])=>Promise<object>;
 prepareVision:(allowNetwork:boolean,files?:File[])=>Promise<unknown>;
 prepareSearch:(model:string,allowNetwork:boolean,files:File[]|undefined,signal:AbortSignal,onProgress:(value:string)=>void)=>Promise<unknown>;
};

/**
 * Owns the common runtime-before-model ordering and role dispatch used by
 * both first-run preparation and individual model setup actions.
 */
export async function prepareRoleAssets(request:PreparationRoleRequest,services:PreparationRoleServices):Promise<unknown>{
 const {role,allowNetwork,files}=request;
 // Imported Vision packages bring their own local files; preserve that path's
 // existing no-runtime-acquisition behavior. Every other configured role
 // verifies its app-owned runtime before touching model assets.
 if(!request.runtimeReady&&(role!=='vision'||files===undefined))await services.ensureRuntime(role,allowNetwork);

 if(role==='speech'){
  await services.prepareSpeech(allowNetwork);
  return {completed:true,effect:'verified-assets',role};
 }
 if(role==='ocr'){
  await services.prepareOcr(allowNetwork,request.ocrLanguage??'eng');
  return {completed:true,effect:'verified-assets',role};
 }
 if(role==='decision')return {...await services.prepareDecision(allowNetwork,files),effect:'verified-assets',role};
 if(role==='vision'){
  await services.prepareVision(allowNetwork,files);
  return {completed:true,effect:'verified-assets',role};
 }

 const model=request.searchModel;
 if(!model)throw Error('Search model not configured');
 const controller=new AbortController();
 request.setSearchController(controller);
 try{
  await services.prepareSearch(model,allowNetwork,files,controller.signal,request.onSearchProgress);
  if(controller.signal.aborted)throw Error('Stopped');
  request.check();
  return {completed:true,effect:'verified-assets',role};
 }finally{
  request.setSearchController(null);
  request.onSearchProgress('');
 }
}
