import {capabilityState} from './local-capabilities.ts';
import {buildInputReadings,readingStatus,type ReviewedText} from './input-readings.ts';
import {isOcrImage,type OcrText} from './ocr-text.ts';
import {isPdf,validatePdfText,type PdfText} from './pdf-text.ts';
import type {Transcript} from './speech-transcript.ts';
import type {VisionText} from './vision-text.ts';
import {originalKey,originalRef,type OriginalAsset} from './original-assets.ts';
import {stateHash} from './backup-hash.ts';
import type {ProcessingTool} from './processing-history.ts';
export type ReadingPolicy={ocrModel:string;ocrReady:boolean;ocrLanguage:string;speechModel:string;speechReady:boolean;speechLanguage:string;visionModel?:string;visionReady?:boolean;videoAudioOnly?:boolean;customSpeechModels?:readonly {id:string;role:string;engine:string}[];customVisionModels?:readonly {id:string;role:string;engine:string}[]};
type Adapter<T>=(asset:OriginalAsset,signal:AbortSignal,progress:(s:string)=>void)=>Promise<T>;
export type ReadingAdapters={ocr?:Adapter<OcrText>;pdf?:Adapter<PdfText>;speech?:Adapter<Transcript>;vision?:Adapter<VisionText>};
type RecordRead=<T>(tool:ProcessingTool,input:unknown,work:()=>Promise<T>,project:(result:T)=>unknown)=>Promise<T>;
export async function readInputOriginal(asset:OriginalAsset,policy:ReadingPolicy,adapters:ReadingAdapters,signal:AbortSignal,progress:(s:string)=>void,record:RecordRead):Promise<{reading?:ReviewedText;status:string}>{
 const check=()=>{if(signal.aborted)throw Error('Stopped');};check();
 const videoFrameReady=!!policy.visionModel&&capabilityState('video.frames',policy.visionModel,policy.visionReady===true,[],[],policy.customVisionModels).status==='Ready';
 const videoAudioReady=!!policy.speechModel&&capabilityState('video.audio',policy.speechModel,policy.speechReady,[],policy.customSpeechModels).status==='Ready';
 // An unavailable frame model may leave a video with a useful, explicit audio
 // transcript. Runtime/inference failures from a ready Vision adapter do not
 // trigger this partial fallback.
 const kind=asset.kind==='video'?(policy.videoAudioOnly?'speech':videoFrameReady?'vision':videoAudioReady?'speech':policy.visionModel?'vision':'speech'):isOcrImage(asset)?(policy.visionModel?'vision':'ocr'):isPdf(asset)?'pdf':asset.kind==='audio'?'speech':undefined;
 if(!kind)return {status:'Unsupported'};
 let workError:unknown;
 const tool=kind==='vision'?'image.describe':kind==='ocr'?'image.read':kind==='pdf'?'pdf.read':'speech.transcribe';
 try{
  const reading=await record(tool,{source:{...originalRef(asset),name:asset.name},automatic:true,...(kind==='vision'?{model:policy.visionModel}:kind==='ocr'?{language:policy.ocrLanguage,model:policy.ocrModel}:kind==='speech'?{language:policy.speechLanguage,model:policy.speechModel}:kind==='pdf'?{ocrPolicy:{model:policy.ocrModel,prepared:policy.ocrReady,language:policy.ocrLanguage}}:{})},async()=>{try{
   check();if(kind==='vision'&&capabilityState(asset.kind==='video'?'video.frames':'image.describe',policy.visionModel??'',policy.visionReady===true,[],[],policy.customVisionModels).status!=='Ready')throw Error('Image understanding not prepared');
   if(kind==='ocr'&&capabilityState('image.ocr',policy.ocrModel,policy.ocrReady).status!=='Ready')throw Error('Image text not prepared');
   if(kind==='speech'&&capabilityState(asset.kind==='video'?'video.audio':'audio.transcribe',policy.speechModel,policy.speechReady,[],policy.customSpeechModels).status!=='Ready')throw Error('Speech to text not prepared');
   const adapter=adapters[kind];if(!adapter)throw Error('Reader unsupported');progress(kind==='speech'?'Transcribing':'Reading');
   const value=await adapter(asset,signal,progress);check();
   if(!value||typeof value!=='object'||typeof value.text!=='string')throw Error('Reading failed');
   if(!value.text.trim()){
    if(kind==='pdf'){
     const pdf=value as PdfText;
     validatePdfText(pdf,asset);
     if(!pdf.pages.some(page=>page.ocr))throw Error('No text layer · OCR required');
    }
    throw Error('No text found');
   }
   const result={kind,id:crypto.randomUUID(),value} as ReviewedText;buildInputReadings([result],[{key:originalKey(asset.id),value:asset}]);return result;
  }catch(e){workError=e;throw e;}},r=>({original:originalRef(asset),automatic:true,reviewRequired:false,kind:r.kind,characters:r.value.text.length,textStateHash:stateHash(r.value.text),...(r.kind==='vision'?{model:r.value.model,revision:r.value.revision,runtime:r.value.runtime,scope:r.value.scope,width:r.value.width,height:r.value.height}:r.kind==='ocr'?{processor:r.value.processor,modelFiles:r.value.modelFiles,language:r.value.language,image:r.value.image,regions:r.value.regions.length}:r.kind==='pdf'?{processor:r.value.processor,totalPages:r.value.totalPages,pagesRead:r.value.pages.length,ocrPages:r.value.pages.filter(p=>p.ocr).map(p=>({page:p.page,...p.ocr})),coverage:r.value.status}:{model:r.value.model,language:r.value.language,durationMs:r.value.durationMs,segments:r.value.segments.length,scope:asset.kind==='video'?'video-audio':'audio'})}));
  check();return {reading,status:readingStatus(reading,false)};
 }catch(e){check();if(e!==workError)throw e;return {status:e instanceof Error&&e.message?e.message:'Reading failed'};}
}
