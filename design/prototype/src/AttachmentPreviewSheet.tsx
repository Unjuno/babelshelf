import {OcrImagePreview} from './OcrImagePreview';
import {isOcrImage} from './ocr-text';
import {PdfPreview} from './PdfPreview';
import {isPdf} from './pdf-text';
import type {ComposerAttachment} from './submission-workflow';

type AttachmentReaderCapabilities={
 ocr:{model:string;ready:boolean;reading:boolean};
 pdf:{reading:boolean};
 speech:{supported:boolean;ready:boolean;busy:boolean;reading:boolean;permissionPending:boolean};
 assetAction:boolean;
};

/** Renders one selected attachment and the local readers available for it. */
export function AttachmentPreviewSheet({attachment,readers,onAskAboutImage,onSetupImageText,onReadImageText,onPreparePdfReader,onReadPdfText,onSetupSpeech,onTranscribe,onClose}:{
 attachment:ComposerAttachment|null;
 readers:AttachmentReaderCapabilities;
 onAskAboutImage:()=>void;
 onSetupImageText:()=>void;
 onReadImageText:(attachment:ComposerAttachment)=>void;
 onPreparePdfReader:()=>void;
 onReadPdfText:(attachment:ComposerAttachment)=>void;
 onSetupSpeech:()=>void;
 onTranscribe:(attachment:ComposerAttachment)=>void;
 onClose:()=>void;
}){
 const source=attachment&&(attachment.asset||attachment.file)?attachment.asset??attachment.file:undefined;
 const hasSource=!!source;
 const imageTextSetupRequired=readers.ocr.model!=='tesseract-7'||!readers.ocr.ready;
 const imageTextDisabled=readers.ocr.reading||readers.assetAction;
 const pdfTextDisabled=readers.pdf.reading;
 const speechDisabled=readers.speech.busy||readers.speech.reading||readers.speech.permissionPending||readers.assetAction;
 const canTranscribe=!!attachment&&(attachment.kind==='audio'||attachment.kind==='video')&&hasSource;

 return <div className="original-attachment">{attachment&&<>
  <div className="file-heading">{attachment.name}</div>
  <div className="attachment-status">{attachment.imageRegion?.label??attachment.range?.label??attachment.status}</div>
  {isPdf(attachment)&&hasSource?<PdfPreview input={source!} initialPage={attachment.pdfPage?.page} regions={attachment.pdfPage?.regions} onPrepare={onPreparePdfReader}/>:attachment.imageRegion&&hasSource?<OcrImagePreview input={source!} regions={attachment.imageRegion.regions}/>:attachment.kind==='image'&&attachment.url?<img src={attachment.url} alt={attachment.name}/>:attachment.kind==='audio'&&attachment.url?<audio controls preload="metadata" src={attachment.url} onLoadedMetadata={event=>{if(attachment.range)event.currentTarget.currentTime=Math.min(event.currentTarget.duration,attachment.range.startMs/1000);}}/>:attachment.kind==='video'&&attachment.url?<video controls playsInline preload="metadata" src={attachment.url} onLoadedMetadata={event=>{if(attachment.range?.seekable&&Number.isFinite(event.currentTarget.duration))event.currentTarget.currentTime=Math.max(0,Math.min(event.currentTarget.duration,attachment.range.startMs/1000));}}/>:attachment.kind==='text'&&attachment.text!==undefined?<pre>{attachment.text}</pre>:<div className="empty-state">No preview available</div>}
 </>}
 <div className="action-row">
  {attachment?.kind==='image'&&<button className="quiet-button" onClick={onAskAboutImage}>Ask about image</button>}
  {attachment&&isOcrImage(attachment)&&hasSource&&(imageTextSetupRequired?<button className="quiet-button" disabled={imageTextDisabled} onClick={onSetupImageText}>Set up image text</button>:<button className="quiet-button" disabled={imageTextDisabled} onClick={()=>onReadImageText(attachment)}>Read text</button>)}
  {attachment&&isPdf(attachment)&&hasSource&&<button className="quiet-button" disabled={pdfTextDisabled} onClick={()=>onReadPdfText(attachment)}>Read text</button>}
  {canTranscribe&&(readers.speech.supported&&readers.speech.ready?<button className="quiet-button" disabled={speechDisabled} onClick={()=>onTranscribe(attachment!)}>{attachment!.kind==='video'?'Transcribe audio':'Transcribe'}</button>:<button className="quiet-button" disabled={speechDisabled} onClick={onSetupSpeech}>Set up speech to text</button>)}
  {attachment?.url&&<a className="quiet-button" href={attachment.url} download={attachment.name}>Save original</a>}
  <button className="quiet-button" onClick={onClose}>Close</button>
 </div>
 </div>;
}
