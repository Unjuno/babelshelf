import {CaretDown,CaretRight,FileText,Plus} from '@phosphor-icons/react';

import type {ProductRuntimeState} from './product-runtime-assets.ts';

type Props={
 view:{
  modelLabel:string|undefined;
  configured:boolean;
  enabled:boolean;
  runtime:ProductRuntimeState|undefined;
  busy:boolean;
  progress:string;
  loaded:boolean;
  device:string;
  ready:boolean;
  prepareLabel:string;
  prepareEnabled:boolean;
  customModelSelected:boolean;
  textModelChoosesActions:boolean;
  showD1FileImport:boolean;
  fileGuidance:string;
  otherBusy:{addModel:boolean;installFiles:boolean;asset:boolean;sending:boolean};
 };
 actions:{
  browse:()=>void;
  select:()=>void;
  prepare:()=>void;
  reviewRuntime:()=>void;
  addModel:()=>void;
  supplyD1Files:()=>void;
  toggleLoad:()=>void;
 };
};

/** Decision settings presentation; model, runtime, storage, and network policy stay with their existing owners. */
export function DecisionModelSettingsSection({view,actions}:Props){
 const {modelLabel,configured,enabled,busy,progress,loaded,device,ready,prepareLabel,prepareEnabled,customModelSelected,textModelChoosesActions,showD1FileImport,fileGuidance,otherBusy}=view;
 const needsRuntime=enabled&&!loaded&&view.runtime!=='ready';
 const probing=needsRuntime&&(!view.runtime||view.runtime==='checking');
 const runtimeStatus=probing?'Checking Decision runtime':view.runtime==='missing'?'Decision runtime required · model files not checked':'Decision runtime check unavailable';
 const status=needsRuntime?runtimeStatus:enabled?(busy?progress||'Checking':loaded?'Loaded · '+device:ready?'Files verified · text decisions':'Not prepared · text decisions'):configured?'Runtime not connected':'Not configured';
 return <section className="model-settings" data-model-role="decision" tabIndex={-1}>
  <div className="speech-heading"><h2>Decision model</h2><button type="button" className="icon-button" aria-label="Browse decision models" onClick={actions.browse}><Plus size={20}/></button></div>
  <button className="model-picker" aria-label="Decision model" aria-haspopup="dialog" onClick={actions.select}><span>{modelLabel}</span><CaretDown size={17}/></button>
  <div className="model-preparation"><span role="status">{status}</span>
   {needsRuntime?<button className="quiet-button" aria-label="Set up decision runtime" disabled={probing||!prepareEnabled} onClick={actions.reviewRuntime}>Set up</button>
    :<button className="quiet-button" aria-label={customModelSelected&&!ready?'Import selected decision model files':'Prepare decision model'} disabled={!prepareEnabled} onClick={actions.prepare}>{prepareLabel}</button>}
  </div>
  {!configured&&<p className="source-revision">Optional for chat. The Text model can respond without a Decision model.</p>}
  {textModelChoosesActions&&<p className="source-revision">The selected Text model chooses actions itself. A Decision model is not used for chat with this Text model.</p>}
  <details className="settings-more"><summary>More decision options<CaretRight size={18}/></summary>
   <h3 className="model-action-label">Add or choose model</h3><button className="settings-action" disabled={otherBusy.addModel} onClick={actions.addModel}>Add new D1 decision model from ONNX<Plus size={18}/></button>
   <div className="source-revision">New model · D1 text ONNX package with config and tokenizer</div>
   <h3 className="model-action-label">Files for selected model</h3>
   {showD1FileImport&&<button className="settings-action" aria-label="Supply files for selected Open d1 Omni 600M" disabled={needsRuntime||otherBusy.installFiles||otherBusy.asset||otherBusy.sending} onClick={actions.supplyD1Files}>Supply files to selected D1 model<FileText size={18}/></button>}
   <div className="source-revision">{needsRuntime&&showD1FileImport?'Choose Set up to prepare just the runtime, then supply local D1 files.':fileGuidance}</div>
   {enabled&&!needsRuntime&&<p className="source-revision">Loading Decision unloads Text. The next Text request may need to reload it. Saved model files stay on this device.</p>}
   {enabled&&<div className="action-row"><button className="quiet-button" aria-label={loaded?'Unload decision model':'Load decision model'} disabled={needsRuntime||busy||otherBusy.asset||otherBusy.sending} onClick={actions.toggleLoad}>{loaded?'Unload':'Load'}</button></div>}
  </details>
 </section>;
}
