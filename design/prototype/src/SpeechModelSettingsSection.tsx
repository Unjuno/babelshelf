import {CaretDown,CaretRight,Plus} from '@phosphor-icons/react';

type Props={
 view:{
  modelLabel:string;
  languageLabel:string;
  status:string;
  customModelSelected:boolean;
  ready:boolean;
  preparationEnabled:boolean;
  preparationLabel:string;
  preparing:boolean;
  addModelDisabled:boolean;
 };
 actions:{
  browse:()=>void;
  selectModel:()=>void;
  selectLanguage:()=>void;
  prepare:()=>void;
  stop:()=>void;
  addModel:()=>void;
 };
};

/** Speech-model settings presentation; selection, readiness, and asset policy stay with their existing owners. */
export function SpeechModelSettingsSection({view,actions}:Props){
 const {modelLabel,languageLabel,status,customModelSelected,ready,preparationEnabled,preparationLabel,preparing,addModelDisabled}=view;
 return <section className="model-settings speech-settings" data-model-role="speech" tabIndex={-1}>
  <div className="speech-heading"><h2>Speech to text</h2><button type="button" className="icon-button" aria-label="Add transcription model" onClick={actions.browse}><Plus size={21}/></button></div>
  <button type="button" className="model-picker" aria-label="Transcription model" aria-haspopup="dialog" onClick={actions.selectModel}><span>{modelLabel}</span><CaretDown size={17}/></button>
  <button type="button" className="model-picker" aria-label="Speech language" aria-haspopup="dialog" onClick={actions.selectLanguage}><span>Language · {languageLabel}</span><CaretDown size={17}/></button>
  <div className="model-preparation"><span>{status}</span><button type="button" className="quiet-button" aria-label={customModelSelected&&!ready?'Import speech model files':'Prepare transcription model'} disabled={!preparationEnabled} onClick={actions.prepare}>{customModelSelected&&!ready?'Use local speech files':preparationLabel}</button>{preparing&&<button type="button" className="quiet-button" onClick={actions.stop}>Stop</button>}</div>
  <details className="settings-more"><summary>More speech options<CaretRight size={18}/></summary><button type="button" className="settings-action" disabled={addModelDisabled} onClick={actions.addModel}>Add new speech model (Whisper ONNX)<Plus size={18}/></button><div className="source-revision">New model · compatible Whisper ONNX package only</div></details>
 </section>;
}
