import {CaretRight} from '@phosphor-icons/react';
import type {MediaReadingStatus} from './model-file-guidance.ts';
import type {ModelRole} from './model-role-contract.ts';

type MediaModelRole=Extract<ModelRole,'speech'|'ocr'|'vision'>;

type Props={
 status:MediaReadingStatus;
 pdfReader:{checking:boolean;prepared?:boolean;downloadsAllowed:boolean;disabled:boolean};
 actions:{
  chooseFiles:(accept:string)=>void;
  openModelSettings:(role:MediaModelRole)=>void;
  checkPdfReader:()=>void;
 };
};

export function MediaSettingsScreen({status,pdfReader,actions}:Props){
 const pdfReaderLabel=pdfReader.checking?'Checking':pdfReader.prepared?'Prepared - check':pdfReader.downloadsAllowed?'Check / prepare':'Check local files';
 return <section aria-label="Media reading"><h2>Media reading</h2>
  <div className="media-format"><button type="button" className="capability-action" aria-label="Add PDF to input" onClick={()=>actions.chooseFiles('.pdf')}><span>PDF<small className="capability-hint">{status.pdf[0]}</small></span><span className="capability-status">Add PDF <CaretRight size={17}/></span></button><button type="button" className="media-model-action" onClick={()=>actions.openModelSettings('ocr')}><span>{status.pdf[1]}</span><span>OCR model <CaretRight size={17}/></span></button><button type="button" className="media-model-action" disabled={pdfReader.disabled} onClick={actions.checkPdfReader}><span>PDF reader</span><span>{pdfReaderLabel}</span></button></div>
  <div className="media-format"><button type="button" className="capability-action" aria-label="Add image to input" onClick={()=>actions.chooseFiles('image/png,image/jpeg')}><span>Image</span><span className="capability-status">Add image <CaretRight size={17}/></span></button><button type="button" className="media-model-action" onClick={()=>actions.openModelSettings('ocr')}><span>{status.image[0]}</span><span>OCR model <CaretRight size={17}/></span></button><button type="button" className="media-model-action" onClick={()=>actions.openModelSettings('vision')}><span>{status.image[1]}</span><span>Vision model <CaretRight size={17}/></span></button></div>
  <div className="media-format"><button type="button" className="capability-action" aria-label="Add audio to input" onClick={()=>actions.chooseFiles('audio/*')}><span>Audio</span><span className="capability-status">Add audio <CaretRight size={17}/></span></button><button type="button" className="media-model-action" onClick={()=>actions.openModelSettings('speech')}><span>{status.audio[0]}</span><span>Speech model <CaretRight size={17}/></span></button></div>
  <div className="media-format"><button type="button" className="capability-action" aria-label="Add video to input" onClick={()=>actions.chooseFiles('video/*')}><span>Video<small className="capability-hint">{status.video[0]}</small></span><span className="capability-status">Add video <CaretRight size={17}/></span></button><button type="button" className="media-model-action" onClick={()=>actions.openModelSettings('speech')}><span>{status.video[1]}</span><span>Speech model <CaretRight size={17}/></span></button><button type="button" className="media-model-action" aria-label="Configure video frame model" onClick={()=>actions.openModelSettings('vision')}><span>{status.video[2]}</span><span>Vision model <CaretRight size={17}/></span></button></div>
 </section>;
}
