import {useRef,useState} from 'react';
import type {CustomToolCapability} from './custom-tool-types.ts';
import {CUSTOM_TOOL_STARTER_CODE,CUSTOM_TOOL_STARTER_ID,CUSTOM_TOOL_STARTER_INPUT_SCHEMA_TEXT,CUSTOM_TOOL_STARTER_INSTRUCTIONS,CUSTOM_TOOL_STARTER_TITLE,type ToolPackageDraftFieldPatch,type ToolPackageDraftView} from './tool-package-authoring-contract.ts';

type GeneratedToolDraft={id:string;title:string;instructions:string;inputSchema:unknown;code:string;capabilities:CustomToolCapability[]};
type ToolPackageAuthoringPorts={
 selectedModel:string|undefined;
 loadedModel:string|undefined;
 canGenerate:boolean;
 isModelCurrent:(model:string)=>boolean;
 generate:(model:string,idea:string)=>Promise<GeneratedToolDraft>;
 stop:()=>void;
 clearError:()=>void;
 showError:(message:string)=>void;
 showReady:()=>void;
};

function starterDraft():ToolPackageDraftView{return {id:CUSTOM_TOOL_STARTER_ID,title:CUSTOM_TOOL_STARTER_TITLE,instructions:CUSTOM_TOOL_STARTER_INSTRUCTIONS,inputSchema:CUSTOM_TOOL_STARTER_INPUT_SCHEMA_TEXT,code:CUSTOM_TOOL_STARTER_CODE,capabilities:[],suggestedCapabilities:[],idea:''};}

/** Owns the editable tool-package draft and model-assisted draft lifecycle. */
export function useToolPackageAuthoring(ports:ToolPackageAuthoringPorts){
 const [draft,setDraft]=useState(starterDraft),[drafting,setDrafting]=useState(false);
 const portsRef=useRef(ports),generationLock=useRef(false);portsRef.current=ports;
 const dirty=draft.id!==CUSTOM_TOOL_STARTER_ID||draft.title!==CUSTOM_TOOL_STARTER_TITLE||draft.instructions!==CUSTOM_TOOL_STARTER_INSTRUCTIONS||draft.inputSchema!==CUSTOM_TOOL_STARTER_INPUT_SCHEMA_TEXT||draft.code!==CUSTOM_TOOL_STARTER_CODE||draft.capabilities.length>0||draft.suggestedCapabilities.length>0||draft.idea!=='';

 function update(patch:ToolPackageDraftFieldPatch){setDraft(current=>({...current,...patch}));}
 function toggleCapability(capability:CustomToolCapability,enabled:boolean){setDraft(current=>({...current,capabilities:enabled?(current.capabilities.includes(capability)?current.capabilities:[...current.capabilities,capability]):current.capabilities.filter(value=>value!==capability)}));}
 function clear(){setDraft(starterDraft());}
 async function generate(){
  if(generationLock.current)return;
  const current=portsRef.current;
  if(!draft.idea.trim())return current.showError('Describe what the tool should do');
  const selected=current.selectedModel;
  if(!selected||current.loadedModel!==selected)return current.showError('Load the selected Text model before drafting');
  if(!current.canGenerate)return current.showError('Model busy');
  generationLock.current=true;
  current.clearError();
  setDrafting(true);
  try{
   const generated=await current.generate(selected,draft.idea);
   if(!portsRef.current.isModelCurrent(selected))throw Error('Selected model changed · retry');
   setDraft(current=>({...current,id:generated.id,title:generated.title,instructions:generated.instructions,inputSchema:JSON.stringify(generated.inputSchema,null,2),code:generated.code,suggestedCapabilities:[...generated.capabilities]}));
   portsRef.current.showReady();
  }catch(error){portsRef.current.showError((error as Error).message==='Stopped'?'Draft stopped':(error as Error).message||'Could not draft tool');}
  finally{generationLock.current=false;setDrafting(false);}
 }
 function stop(){if(generationLock.current)portsRef.current.stop();}

 return {draft,drafting,dirty,update,toggleCapability,clear,generate,stop};
}
