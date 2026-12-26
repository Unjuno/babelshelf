import {useEffect,useState} from 'react';
import {CaretDown,CaretRight,FileText,Plus} from '@phosphor-icons/react';
import {LfmContextNotice,LfmContextSettings} from './LfmContextSettings.tsx';
import {describeTextDeviceCheck,type TextDeviceCheck} from './text-device-check.ts';
import {selectedTextFileGuidance} from './model-file-guidance.ts';
import {requiresLargeContextLoadConfirmation} from './large-context-load.ts';
import {storageBytes} from './device-storage.ts';
import type {textModelControls} from './text-model-controls.ts';
import type {ProductRuntimeState} from './product-runtime-assets.ts';

type TextRuntimeState=ProductRuntimeState|'unknown'|undefined;
type Props={
 view:{
  model:{id:string;label:string;custom:boolean;lfm3:boolean;contextTokens:number;loaded:boolean;filesPresent:boolean;statusError:boolean;incompleteAssets:number;partialBytes:number};
  controls:ReturnType<typeof textModelControls>;
  runtime:{role:string|null;state:TextRuntimeState;downloads:boolean;checking:boolean;preparing:boolean};
  busy:{storage:boolean;recovery:boolean;asset:boolean;engine:boolean;processor:boolean;sending:boolean;customModel:boolean;discard:boolean;deviceCheck:boolean};
  progress:string;
  device:{error:string;result:TextDeviceCheck|null;testStatus:string};
  fileGuidance:string;
 };
 actions:{
  browse:()=>void;select:()=>void;changeContext:(value:number)=>void;setEightKContext:()=>void;
  discardIncomplete:()=>Promise<boolean>;retryCheck:()=>void;checkRuntime:()=>void;verify:()=>void;
  unload:()=>void;setup:()=>void;load:()=>void;prepare:()=>void;stopAssets:()=>void;prepareRuntime:()=>void;
  addModel:()=>void;installFiles:()=>void;checkDevice:()=>void;testGeneration:()=>void;stopTest:()=>void;
 };
};

/** Text-model settings presentation and its view-only confirmation state. Product policy and effects stay with their existing owners. */
export function TextModelSettingsSection({view,actions}:Props){
 const {model,controls,runtime,busy,progress,device,fileGuidance}=view;
 const [discardConfirmation,setDiscardConfirmation]=useState(false);
 const [largeContextConfirmation,setLargeContextConfirmation]=useState(false);
 useEffect(()=>{setLargeContextConfirmation(false);},[model.id]);
 const contextDisabled=busy.storage||busy.recovery||busy.engine||busy.sending||busy.processor;
 const load=()=>{
  if(requiresLargeContextLoadConfirmation(model.id,model.custom,model.contextTokens))setLargeContextConfirmation(true);
  else actions.load();
 };
 return <section className="model-settings" data-model-role="text" tabIndex={-1}>
  <div className="speech-heading"><h2>Text model</h2><button type="button" className="icon-button" aria-label="Browse text models" onClick={actions.browse}><Plus size={20}/></button></div>
  <button className="model-picker" aria-label="Text model" aria-haspopup="dialog" onClick={actions.select}><span>{model.label}</span><CaretDown size={17}/></button>
  {model.lfm3&&<LfmContextNotice value={model.contextTokens} disabled={contextDisabled} onChange={actions.changeContext}/>}
  <div className="model-preparation">
   <span>{controls.status}</span>
   {model.incompleteAssets>0&&<button type="button" className="quiet-button" disabled={busy.engine||busy.asset||busy.sending||busy.discard} onClick={()=>setDiscardConfirmation(true)}>Discard incomplete download · {storageBytes(model.partialBytes)}</button>}
   {model.statusError&&!model.loaded&&<button className="quiet-button" aria-label="Retry text model file check" disabled={!controls.retry} onClick={actions.retryCheck}>Retry check</button>}
   {runtime.state==='unavailable'&&<button className="quiet-button" disabled={busy.processor} onClick={actions.checkRuntime}>Check runtime</button>}
   {model.filesPresent&&<button className="quiet-button" aria-label="Verify text model" disabled={!controls.verify} onClick={actions.verify}>Verify</button>}
   {model.loaded?<button className="quiet-button" disabled={!controls.unload} onClick={actions.unload}>Unload</button>:model.filesPresent&&controls.setup?<button className="quiet-button" onClick={actions.setup}>Set up</button>:model.filesPresent?<button className="quiet-button" disabled={!controls.load} onClick={load}>Load</button>:!model.statusError&&!model.custom?<button className="quiet-button" aria-label={controls.setup?'Set up text model':'Prepare text model'} disabled={!controls.prepare&&!controls.setup} onClick={controls.setup?actions.setup:actions.prepare}>{controls.setup?'Set up':'Prepare'}</button>:null}
  </div>
  {discardConfirmation&&<div className="context-load-confirm" role="alertdialog" aria-label="Discard incomplete model download">
   <strong>Discard incomplete download?</strong>
   <p>This removes only the incomplete download for {model.label} ({storageBytes(model.partialBytes)}). It cannot be resumed; you can prepare the model again later. Complete model files and saved data are not touched.</p>
   <div className="action-row"><button type="button" className="quiet-button" disabled={busy.discard} onClick={()=>setDiscardConfirmation(false)}>Cancel</button><button type="button" className="solid-button danger-button" disabled={busy.discard} onClick={()=>void actions.discardIncomplete().then(removed=>{if(removed)setDiscardConfirmation(false);})}>{busy.discard?'Removing…':'Discard incomplete data'}</button></div>
  </div>}
  {largeContextConfirmation&&<div className="context-load-confirm" role="group" aria-label="Large context load options">
   <strong>{model.contextTokens/1024}K context selected</strong>
   <p>High contexts use more memory and can load slowly or fail on this device. Start with 8K to check the model first?</p>
   <div className="action-row"><button className="quiet-button" onClick={()=>setLargeContextConfirmation(false)}>Cancel</button><button className="quiet-button" onClick={()=>{setLargeContextConfirmation(false);actions.setEightKContext();}}>Set 8K</button><button className="solid-button" disabled={!controls.load} onClick={()=>{setLargeContextConfirmation(false);actions.load();}}>Continue at {model.contextTokens/1024}K</button></div>
  </div>}
  {runtime.role&&<div className="model-preparation">
   <span>Runtime · {runtime.state==='ready'?'Prepared':runtime.state==='missing'?'Not prepared':runtime.state==='unavailable'?'Check unavailable':runtime.state==='checking'?'Checking':'Not checked'}</span>
   <button className="quiet-button" aria-label={runtime.state==='ready'?'Check text runtime':runtime.downloads?'Prepare text runtime':'Check local text runtime files'} disabled={busy.processor||runtime.state==='checking'} onClick={actions.prepareRuntime}>{runtime.preparing?'Working…':runtime.state==='ready'?'Check runtime':runtime.downloads?'Prepare runtime':'Check local files'}</button>
   {runtime.preparing&&<button className="quiet-button" onClick={actions.stopAssets}>Stop</button>}
  </div>}
  {progress&&<div className="speech-runtime-status" role="status">{progress}</div>}
  <details className="settings-more"><summary>More text options<CaretRight size={18}/></summary>
   <p className="source-revision">Reloading unloads the model from memory. Files stay on this device; the next load checks them once. Further messages reuse the loaded model.</p>
   {model.lfm3&&<LfmContextSettings value={model.contextTokens} disabled={contextDisabled} onChange={actions.changeContext}/>}
   <h3 className="model-action-label">Add custom model</h3><button className="settings-action" disabled={busy.customModel||busy.asset||busy.engine} onClick={actions.addModel}>Add new text model from GGUF<Plus size={18}/></button>
   <div className="source-revision">New model · compatible Qwen3, Qwen3.5, LFM2 or LFM3 GGUF</div>
   <h3 className="model-action-label">Install or repair selected model</h3>
   {model.id&&<button className="settings-action" aria-label={'Install local files for selected text model: '+model.label} disabled={!controls.importFiles} onClick={actions.installFiles}>Install files for {model.label}<FileText size={18}/></button>}
   <div className="source-revision">{fileGuidance}</div>
   <div className="action-row"><button className="quiet-button" disabled={!model.id||busy.deviceCheck||busy.engine||busy.asset||busy.sending} onClick={actions.checkDevice}>{busy.deviceCheck?'Checking…':'Check device'}</button><button className="quiet-button" disabled={!model.id||!model.loaded||busy.engine||busy.asset||busy.sending||busy.processor} onClick={actions.testGeneration}>Test generation</button>{device.testStatus==='Generating locally…'&&<button className="quiet-button" onClick={actions.stopTest}>Stop test</button>}{model.id&&!model.loaded&&<span className="source-revision">Load selected model to test generation</span>}</div>
   {device.testStatus&&<div className="speech-runtime-status" role="status" aria-label="Text model test result">{device.testStatus}</div>}
   {busy.deviceCheck&&<div className="speech-runtime-status" role="status">Checking storage and available processors…</div>}
   {device.error&&<div className="creation-error" role="alert">{device.error}</div>}
   {device.result&&<div className="speech-runtime-status" role="status">{describeTextDeviceCheck(device.result)}</div>}
  </details>
 </section>;
}
