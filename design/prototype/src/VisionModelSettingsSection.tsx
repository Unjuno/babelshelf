import {CaretDown,CaretRight,FileText,Plus} from '@phosphor-icons/react';

type Props={
 view:{
  modelLabel:string;
  status:string;
  preparationLabel:string;
  preparationButtonLabel:string;
  preparationDisabled:boolean;
  preparing:boolean;
  preparationError:string;
  moreActionsDisabled:boolean;
  chooseFilesDisabled:boolean;
 };
 actions:{
  browse:()=>void;
  selectModel:()=>void;
  prepare:()=>void;
  stop:()=>void;
  addLocalModel:()=>void;
  chooseFiles:()=>void;
 };
};

/** Vision settings presentation; model selection, capability checks and asset policy stay with their existing owners. */
export function VisionModelSettingsSection({view,actions}:Props){
 const {modelLabel,status,preparationLabel,preparationButtonLabel,preparationDisabled,preparing,preparationError,moreActionsDisabled,chooseFilesDisabled}=view;
 return <section className="model-settings" data-model-role="vision" tabIndex={-1}>
  <div className="speech-heading"><h2>Image understanding</h2><button type="button" className="icon-button" aria-label="Browse vision models" onClick={actions.browse}><Plus size={21}/></button></div>
  <button type="button" className="model-picker" aria-label="Vision model" aria-haspopup="dialog" onClick={actions.selectModel}><span>{modelLabel}</span><CaretDown size={17}/></button>
  <div className="model-preparation"><span>{status}</span><button type="button" className="quiet-button" aria-label={preparationButtonLabel} disabled={preparationDisabled} onClick={actions.prepare}>{preparationLabel}</button>{preparing&&<button type="button" className="quiet-button" onClick={actions.stop}>Stop</button>}</div>
  {preparationError&&<div className="speech-runtime-status" role="alert">{preparationError}</div>}
  <details className="settings-more"><summary>More image options<CaretRight size={18}/></summary><button type="button" className="settings-action" disabled={moreActionsDisabled} onClick={actions.addLocalModel}>Add local LFM2-VL ONNX model<Plus size={18}/></button><button type="button" className="settings-action" disabled={chooseFilesDisabled} onClick={actions.chooseFiles}>Choose files for selected Vision model<FileText size={18}/></button><div className="source-revision">LFM2-VL ONNX · WebGPU · Q4F16 · local files only · execution must be tested on this device</div></details>
 </section>;
}
