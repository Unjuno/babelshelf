import {decisionManifest,decisionModelDescriptor} from './decision-assets';
import type {CustomDecisionModel} from './model-registry-contract.ts';
import {pinDecisionIdentity} from './decision-port';
import {useEffect,useRef,useState} from 'react';
import {DecisionClient} from './decision-control';
import {inferenceLeaseManager,type InferenceLease} from './inference-lease';
import type {DecisionQuestion} from './decision';
export function useDecision(model:string,customModels:readonly CustomDecisionModel[]=[],runtimeReady=true){
 const custom=customModels.find(item=>item.id===model),enabled=model===decisionManifest.id||!!custom,descriptor=enabled?decisionModelDescriptor(custom??model):null;
 const [,setLoaded]=useState(false),[,setBusy]=useState(false),[progress,setProgress]=useState(''),[device,setDevice]=useState('');
 const selection=useRef({enabled,model,revision:custom?.revision});if(selection.current.enabled!==enabled||selection.current.model!==model||selection.current.revision!==custom?.revision)selection.current={enabled,model,revision:custom?.revision};const selected=selection.current;
 const [verified,setVerified]=useState<typeof selected|null>(null);
 const ready=verified===selected;
 const setReady=(ok:boolean)=>setVerified(ok?selected:null);
 const assertSelection=()=>{if(selection.current!==selected||!selected.enabled)throw Error('Decision selection changed');};
 const epoch=useRef(0),residentLease=useRef<InferenceLease|null>(null),releasingLease=useRef<Promise<void>|null>(null);
 const releaseResident=async()=>{const lease=residentLease.current;residentLease.current=null;if(lease){let pending:Promise<void>|null=null;pending=(async()=>{try{await lease.release();}finally{if(releasingLease.current===pending)releasingLease.current=null;}})();releasingLease.current=pending;await pending;return;}if(releasingLease.current)await releasingLease.current;};
 const client=useRef<DecisionClient|null>(null);client.current??=new DecisionClient(()=>new Worker(new URL('./decision-worker.ts',import.meta.url),{type:'module'}),(active,text)=>{setBusy(active);if(text)setProgress(text);},()=>{setLoaded(false);void releaseResident();});
 // A runtime probe belongs to the service worker. Changing its readiness must
 // not tear down a resident inference session or release the model lease.
 const checking=useRef<Promise<{prepared:boolean;loaded:boolean;bytes:number}>|null>(null);
 useEffect(()=>{
  ++epoch.current;setReady(false);setLoaded(false);setProgress('');
  return ()=>{++epoch.current;checking.current=null;client.current!.dispose();void releaseResident();};
 },[selected]);
 useEffect(()=>{
  if(!enabled||!runtimeReady||client.current!.loaded||client.current!.working)return;
  const own=epoch.current;
  const pending=client.current!.call('status',{model:custom??model});
  checking.current=pending;
  pending.then(value=>{
   if(own===epoch.current&&selected===selection.current){setReady(value.prepared);setLoaded(value.loaded);}
  },error=>{if(own===epoch.current&&selected===selection.current)setProgress(error.message);}).finally(()=>{
   if(checking.current===pending)checking.current=null;
  });
 },[selected,runtimeReady]);
 const load=async()=>{assertSelection();const own=epoch.current;let acquired:InferenceLease|null=null;try{if(!residentLease.current)acquired=await inferenceLeaseManager.acquire('Decision');if(own!==epoch.current||selection.current!==selected){if(acquired){await acquired.release();acquired=null;}throw Error('Decision selection changed');}const result=await client.current!.call('load',{model:custom??model});if(own!==epoch.current||selection.current!==selected){if(acquired){await acquired.release();acquired=null;}throw Error('Decision selection changed');}if(result.loaded){if(acquired){if(residentLease.current)await acquired.release();else residentLease.current=acquired;acquired=null;}}else if(acquired){await acquired.release();acquired=null;}setReady(result.prepared);setLoaded(result.loaded);setDevice(result.device);setProgress(result.loaded?'Loaded':'Not loaded');return result;}catch(e){if(acquired)await acquired.release();if(own===epoch.current&&selection.current===selected){await releaseResident();setLoaded(false);}throw e;}};
 const unload=async()=>{assertSelection();const own=epoch.current;try{const result=client.current!.active?await client.current!.call('unload'):{loaded:false};if(own===epoch.current&&selection.current===selected){await releaseResident();setLoaded(false);setProgress('Unloaded');}return result;}catch(e){if(own===epoch.current&&selection.current===selected){client.current!.dispose();await releaseResident();setLoaded(false);}throw e;}};
 const classify=async(state:string,question:DecisionQuestion)=>{assertSelection();const own=epoch.current;const temporary=residentLease.current?null:await inferenceLeaseManager.acquire('Decision');try{if(own!==epoch.current||selection.current!==selected)throw Error('Decision selection changed');return await client.current!.call('classify',{state,question,model:custom??model});}finally{if(temporary)await temporary.release();if(own===epoch.current&&selection.current===selected&&!client.current!.active)await releaseResident();}};
 const stop=()=>{if(selection.current===selected){client.current!.stop();if(!client.current!.active)void releaseResident();}};
 return {enabled,identity:pinDecisionIdentity({model:descriptor?.id??decisionManifest.id,revision:descriptor?.revision??decisionManifest.conversion.revision,inputLimit:descriptor?.inputLimit??decisionManifest.inputLimit,scope:'text-only'}),ready:enabled&&runtimeReady&&ready,get loaded(){return selection.current===selected&&client.current!.loaded;},get busy(){return client.current!.working;},progress,device,load,unload,stop,stopIfBusy:()=>{if(selection.current===selected&&client.current!.working)stop();},prepare:async(allowNetwork:boolean,localFiles?:File[])=>{assertSelection();const own=epoch.current,wasReady=ready;
  if(checking.current){
   const status=await checking.current;
   if(own!==epoch.current||selection.current!==selected)throw Error('Decision selection changed');
   if(status.prepared&&!localFiles){
    setReady(true);setProgress('Verified');
    return {prepared:true,bytes:status.bytes};
   }
  }
  setReady(false);try{const result=await client.current!.call('prepare',{allowNetwork:localFiles?false:allowNetwork,model:custom??model,localFiles});if(own===epoch.current&&selection.current===selected){setReady(result.prepared);setProgress('Verified');}return result;}catch(e){if(own===epoch.current&&selection.current===selected&&(e as Error).message==='Stopped')setReady(wasReady);throw e;}},classify};
}
