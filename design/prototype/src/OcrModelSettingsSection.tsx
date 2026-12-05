import {CaretDown,Plus} from '@phosphor-icons/react';

type Props={
 view:{
  modelLabel:string;
  languageLabel:string;
  languageDisabled:boolean;
  status:string;
  preparationEnabled:boolean;
  preparationLabel:string;
  preparing:boolean;
 };
 actions:{
  browse:()=>void;
  selectModel:()=>void;
  selectLanguage:()=>void;
  prepare:()=>void;
  stop:()=>void;
 };
};

/** Image-text settings presentation; model, language, readiness, and preparation policy stay with their existing owners. */
export function OcrModelSettingsSection({view,actions}:Props){
 const {modelLabel,languageLabel,languageDisabled,status,preparationEnabled,preparationLabel,preparing}=view;
 return <section className="model-settings" data-model-role="ocr" tabIndex={-1}>
  <div className="speech-heading"><h2>Image text</h2><button type="button" className="icon-button" aria-label="Browse image text models" onClick={actions.browse}><Plus size={21}/></button></div>
  <button type="button" className="model-picker" aria-label="Image text model" aria-haspopup="dialog" onClick={actions.selectModel}><span>{modelLabel}</span><CaretDown size={17}/></button>
  <button type="button" className="model-picker" aria-label="Image text language" aria-haspopup="dialog" disabled={languageDisabled} onClick={actions.selectLanguage}><span>{languageLabel}</span><CaretDown size={17}/></button>
  <div className="model-preparation"><span>{status}</span><button type="button" className="quiet-button" aria-label="Prepare image text model" disabled={!preparationEnabled} onClick={actions.prepare}>{preparationLabel}</button>{preparing&&<button type="button" className="quiet-button" onClick={actions.stop}>Stop</button>}</div>
  <div className="source-revision">Tesseract adapter only · custom OCR models unavailable</div>
 </section>;
}
