import {useRef,useState} from 'react';
import {applyModelSet,createUserModelSet,modelSetsFor,type ModelSetId} from './model-sets.ts';
import {readPreferenceWithFallback,updatePreference} from './preference-records.ts';
import type {ModelPreferences} from './model-preference-contract.ts';
import type {NoteView} from './knowledge-contract.ts';

type ModelSetWorkflowPorts={
 modelPreferences:ModelPreferences;
 storagePending:boolean;
 settingsNeedRecovery:boolean;
 processorBusy:boolean;
 setNotes:(change:(notes:NoteView[])=>NoteView[])=>void;
 flushStorage:()=>Promise<void>;
 refreshSnapshot:()=>Promise<NoteView[]>;
 showError:(message:string)=>void;
 showSaved:()=>void;
 returnToList:()=>void;
};

/** Owns model-set draft/review state, compare-and-save, and conflict recovery. */
export function useModelSetWorkflow(ports:ModelSetWorkflowPorts){
 const [draft,setDraft]=useState<ModelSetId|null>(null),[expected,setExpected]=useState(''),[applying,setApplying]=useState(false),[applied,setApplied]=useState(false),[name,setName]=useState(''),[detail,setDetail]=useState('');
 const lock=useRef(false);

 function open(){setDraft(null);setApplied(false);}
 function beginSave(){setName('');setDetail('');setExpected(JSON.stringify(ports.modelPreferences));}
 function review(id:ModelSetId){if(!modelSetsFor(ports.modelPreferences).some(set=>set.id===id))return false;setApplied(false);setDraft(id);setExpected(JSON.stringify(ports.modelPreferences));return true;}

 async function save(){
  if(lock.current||ports.storagePending||ports.settingsNeedRecovery||!expected)return;
  lock.current=true;setApplying(true);
  try{
   const created=createUserModelSet(ports.modelPreferences,name,detail);let changed=false;
   ports.setNotes(records=>{const current=readPreferenceWithFallback('models',records).value;if(JSON.stringify(current)!==expected){changed=true;return records;}return updatePreference('models',records,value=>({...value,customSets:[...value.customSets,created]}));});
   await ports.flushStorage();
   if(changed){await ports.refreshSnapshot();ports.returnToList();ports.showError('Model settings changed · open the set list again');return;}
   setName('');setDetail('');ports.returnToList();ports.showSaved();
  }catch(error){ports.showError((error as Error).message||'Model set could not be saved');}
  finally{lock.current=false;setApplying(false);}
 }

 async function apply(){
  if(!draft||lock.current||ports.storagePending||ports.settingsNeedRecovery||ports.processorBusy)return;
  lock.current=true;setApplying(true);
  try{
   let changed=false;
   ports.setNotes(records=>{const current=readPreferenceWithFallback('models',records).value;if(JSON.stringify(current)!==expected){changed=true;return records;}return updatePreference('models',records,value=>applyModelSet(value,draft));});
   await ports.flushStorage();
   if(changed){const fresh=await ports.refreshSnapshot();setExpected(JSON.stringify(readPreferenceWithFallback('models',fresh).value));setDraft(null);ports.returnToList();ports.showError('Model settings changed · choose the set again');return;}
   setApplied(true);
  }catch(error){
   const message=(error as Error).message;
   if(/version conflict|changed/i.test(message)){
    try{const fresh=await ports.refreshSnapshot();setExpected(JSON.stringify(readPreferenceWithFallback('models',fresh).value));setDraft(null);ports.returnToList();ports.showError('Model settings changed · choose the set again');}
    catch{ports.showError('Could not refresh model settings · close and reopen');}
   }else ports.showError(message||'Model set could not be saved');
  }finally{lock.current=false;setApplying(false);}
 }

 return {draft,applying,applied,name,detail,setName,setDetail,open,beginSave,review,save,apply,isSaving:()=>lock.current};
}
