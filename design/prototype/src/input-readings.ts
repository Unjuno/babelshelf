import {ocrTextNote,validateOcrText,type OcrText} from './ocr-text.ts';
import {pdfTextNote,validatePdfText,type PdfText} from './pdf-text.ts';
import {transcriptNote,validateTranscript,videoTimingCoverage,type Transcript} from './speech-transcript.ts';
import {visionTextNote,validateVisionText,type VisionText} from './vision-text.ts';
import {videoVisionCoverage} from './video-observations.ts';
import {originalKey,type OriginalAsset} from './original-assets.ts';
import type {SourceRef} from './source-reference-contract.ts';
import type {CurrentInputRef,InputReadingRef} from './input-reading-contract.ts';
import type {OriginalRef} from './original-ref-contract.ts';
import {requestsCrossSource} from './saved-knowledge-reference.ts';
// @ts-expect-error Shared canonical core is JavaScript.
import {searchableNoteIds,searchNotes,chunks,latest} from '../../../dist/core.js';
export type ReviewedText={kind:'ocr';id:string;value:OcrText}|{kind:'pdf';id:string;value:PdfText}|{kind:'speech';id:string;value:Transcript}|{kind:'vision';id:string;value:VisionText};
export function inputReadingKind(note:any):InputReadingRef['kind']|undefined{
 const kinds=([['ocr','ocrText'],['pdf','pdfText'],['speech','transcription'],['vision','visionText']] as const).filter(([,field])=>note?.[field]);
 return !note?.originalAsset&&kinds.length===1?kinds[0][0]:undefined;
}
export function routeInputRequest<T extends {action:string}>(request:T,inputs:CurrentInputRef[],literal:boolean,question=''):T{return inputs.length&&!literal&&!requestsCrossSource(question)&&['read','search','chat'].includes(request.action)?{...request,action:'answer'}:request;}
export const readingRef=(r:ReviewedText):InputReadingRef=>({kind:r.kind,noteId:r.id,revision:1});
export const readingStatus=(r:ReviewedText,reviewed=true)=>{const state=reviewed?'reviewed':'extracted';return r.kind==='vision'?(r.value.scope==='sampled-video'?'Video observations generated · sampled frames':'Image observations generated')+(reviewed?' · reviewed':''):r.kind==='ocr'?'Image text '+state:r.kind==='pdf'?'PDF text '+state+' · '+r.value.pages.length+' / '+r.value.totalPages+' pages':(r.value.sourceTrack==='video-audio'?'Audio transcript '+state+' · frames not processed':'Transcript '+state);};
export function buildInputReadings(readings:ReviewedText[],runs:{key:string;value:any}[]){
 if(readings.length>16||new Set(readings.map(r=>r.id)).size!==readings.length)throw Error('Duplicate input reading');
 return readings.map(r=>{const asset=runs.find(v=>v.key===originalKey(r.value?.original?.id??''))?.value as OriginalAsset;
  if(!asset||!r.id||r.id===asset.id)throw Error('Input reading original unavailable');
  if(r.kind==='ocr')return ocrTextNote(r.id,asset,r.value);if(r.kind==='pdf')return pdfTextNote(r.id,asset,r.value);if(r.kind==='speech')return transcriptNote(r.id,asset,r.value);if(r.kind==='vision')return visionTextNote(r.id,asset,r.value);throw Error('Input reading unsupported');
 });
}
export function validateInputReadings(dialogue:{turns?:{attachments?:{reading?:InputReadingRef;asset?:OriginalRef;voice?:unknown}[]}[]}|undefined,notes:any[],runs:{key:string;value:any}[]){
 if(dialogue?.turns!==undefined&&!Array.isArray(dialogue.turns))throw Error('Input reading link invalid');
 const notesById=new Map<string,any>();for(const note of notes)if(note&&typeof note==='object'&&typeof note.id==='string'&&!notesById.has(note.id))notesById.set(note.id,note);
 const runsByKey=new Map<string,any>();for(const run of runs)if(run&&typeof run==='object'&&typeof run.key==='string'&&!runsByKey.has(run.key))runsByKey.set(run.key,run.value);
 for(const turn of dialogue?.turns??[]){
  if(!turn||typeof turn!=='object'||Array.isArray(turn)||(turn.attachments!==undefined&&!Array.isArray(turn.attachments)))throw Error('Input reading link invalid');
  for(const a of turn.attachments??[]){
   if(!a||typeof a!=='object'||Array.isArray(a))throw Error('Input reading link invalid');
   if(a.reading===undefined)continue;
   const r=a.reading;
   if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).sort().join(',')!=='kind,noteId,revision'||!['ocr','pdf','speech','vision'].includes(r.kind)||r.revision!==1||typeof r.noteId!=='string')throw Error('Input reading link invalid');
   const n=notesById.get(r.noteId),v=Array.isArray(n?.revisions)?n.revisions.find((rev:any)=>rev&&typeof rev==='object'&&rev.version===r.revision):undefined;
   const asset=a.asset&&typeof a.asset==='object'&&!Array.isArray(a.asset)&&typeof a.asset.id==='string'?runsByKey.get(originalKey(a.asset.id)) as OriginalAsset|undefined:undefined;
   if(!n||!v||!asset||!a.asset||a.voice||n.originalAsset||n.mediaSource?.id!==a.asset.id||n.mediaSource?.revision!==a.asset.revision||n.mediaSource?.sha256!==a.asset.sha256)throw Error('Input reading link invalid');
   const value=r.kind==='ocr'?n.ocrText:r.kind==='pdf'?n.pdfText:r.kind==='vision'?n.visionText:n.transcription;if(!value||inputReadingKind(n)!==r.kind||v.body!==value.text)throw Error('Input reading text unavailable');
   if(r.kind==='ocr')validateOcrText(value,asset);else if(r.kind==='pdf')validatePdfText(value,asset);else if(r.kind==='vision')validateVisionText(value,asset);else validateTranscript(value,asset);
  }
 }
}
// Scope retrieval to the reviewed attachments, before unrelated history/search.
// One leading excerpt per file precedes additional matches from any one file.
export function readingEvidence(records:any[],refs:CurrentInputRef[],question:string):(SourceRef&{coverage:string})[]{
 if(!refs.length)return [];const eligible=searchableNoteIds(records);
 const recordsById=new Map<string,any>();for(const rec of records)if(rec&&typeof rec==='object'&&typeof rec.id==='string'&&!recordsById.has(rec.id))recordsById.set(rec.id,rec);
 const primary:(SourceRef&{coverage:string})[]=[],extra:(SourceRef&{coverage:string})[]=[];
 const variants=[...new Set([question,question.replace(/([A-Za-z])[-‐‑–]([A-Za-z])/gu,'$1 $2')])];
 for(const ref of refs){const n=recordsById.get(ref.noteId);
  if(ref.kind==='video-audio'){
   const value=n?.visionText,body=n&&latest(n).body,start=value?.audioStart,transcript=value?.audio?.value?.text;
   if(!n||!eligible.has(n.id)||latest(n).version!==ref.revision||value?.scope!=='sampled-video'||value.audio?.status!=='processed'||!Number.isSafeInteger(start)||start<0||typeof transcript!=='string'||!transcript.trim()||value.text!==body||body.slice(start)!==transcript)throw Error('Audio-only transcript unavailable');
   const pieces=chunks(transcript);if(!pieces.length)throw Error('Audio-only transcript unavailable');
   const audioNote={...n,revisions:[{...latest(n),body:transcript}]},foundByRange=new Map<string,any>();
   for(const variant of variants)for(const hit of searchNotes([audioNote],variant,4))if(hit.noteId===n.id){const key=`${hit.noteId}:${hit.start}:${hit.end}`,previous=foundByRange.get(key);if(!previous||(hit.score??0)>(previous.score??0))foundByRange.set(key,hit);}
   const found=[...foundByRange.values()].sort((a,b)=>(b.score??0)-(a.score??0)||a.start-b.start);
   const hits=pieces.map((piece:any,index:number)=>({...piece,index,rank:found.findIndex((hit:any)=>piece.start<hit.end&&piece.end>hit.start)})).sort((a:any,b:any)=>(a.rank<0?Infinity:a.rank)-(b.rank<0?Infinity:b.rank)||a.index-b.index).slice(0,4).map((piece:any)=>({noteId:n.id,revision:ref.revision,title:latest(n).title,start:start+piece.start,end:start+piece.end,quote:piece.quote,coverage:'Video audio-only transcript; estimated timing; visual observations excluded'}));
   primary.push(hits[0]);extra.push(...hits.slice(1));continue;
  }
  if(!n||!eligible.has(n.id)||latest(n).version!==ref.revision||!(ref.kind==='text'?n.originalAsset&&n.attachmentText:ref.kind==='ocr'?n.ocrText:ref.kind==='pdf'?n.pdfText:ref.kind==='vision'?n.visionText:n.transcription))throw Error('Input source changed · retry');
  const mediaOriginal=n.mediaSource?.id?recordsById.get(n.mediaSource.id):undefined;
  const scoped=mediaOriginal?[n,{...mediaOriginal,revisions:mediaOriginal.revisions.map((v:any)=>({...v,body:''}))}]:[n];
  // A hyphenated English compound in a question may be written as two words
  // in the source ("water-cache" / "water cache"). Keep the literal query,
  // and add a spelling variant only within this already-pinned attachment.
  const foundByRange=new Map<string,any>();
  for(const variant of variants)for(const hit of searchNotes(scoped,variant,4))if(hit.noteId===n.id){const key=`${hit.noteId}:${hit.start}:${hit.end}`,previous=foundByRange.get(key);if(!previous||(hit.score??0)>(previous.score??0))foundByRange.set(key,hit);}
  const found=[...foundByRange.values()].sort((a,b)=>(b.score??0)-(a.score??0)||a.start-b.start),fallback=chunks(latest(n).body).slice(0,1).map((c:any)=>({noteId:n.id,revision:ref.revision,title:latest(n).title,...c}));
  const coverage=ref.kind==='ocr'?'Recognized image text only; scene not processed':ref.kind==='pdf'?(n.pdfText.schema===2?'PDF text and recognized page text; OCR may contain errors; ':'PDF text layer; ')+n.pdfText.pages.length+'/'+n.pdfText.totalPages+' pages'+(n.pdfText.pages.some((p:any)=>!p.text.trim())?'; some pages have no extracted text':''):ref.kind==='speech'?(n.transcription.sourceTrack==='video-audio'?'Video audio-only transcript; frames not processed; '+videoTimingCoverage(n.transcription,latest(n).body,ref.revision):'Audio transcript; estimated segment timing'):'Original text';
  const sourceCoverage=ref.kind==='vision'?(n.visionText.scope==='sampled-video'?videoVisionCoverage(n.visionText):'Generated image observations; may be incorrect or speculative; single image only; not verified facts'):coverage;
  let hits=(found.length?found:fallback).map((hit:any)=>({...hit,coverage:sourceCoverage}));
  if(ref.kind==='vision'&&n.visionText.scope==='sampled-video'){
   // Coverage labels describe processing, not observed colors/events. Only
   // actual observation/transcript spans may be proposed as factual quotes.
   const video=n.visionText,ranges=video.frames.map((frame:any)=>({start:frame.start,end:frame.end,quote:frame.text,position:'Sampled frame at '+(frame.timestampUs/1e6).toFixed(3)+' s'}));
   if(video.audio.status==='processed')ranges.push(...chunks(video.audio.value.text).map((part:any)=>({...part,start:video.audioStart+part.start,end:video.audioStart+part.end,position:'Video audio transcript; estimated timing'})));
   hits=ranges.map((range:any,index:number)=>({...range,index,rank:found.findIndex((hit:any)=>range.start<hit.end&&range.end>hit.start)})).sort((a:any,b:any)=>(a.rank<0?Infinity:a.rank)-(b.rank<0?Infinity:b.rank)||a.index-b.index).slice(0,4).map(({start,end,quote,position}:any)=>({noteId:n.id,revision:ref.revision,title:latest(n).title,start,end,quote,coverage:sourceCoverage+'; '+position}));
  }
  if(!hits.length)throw Error('Input text unavailable');primary.push(hits[0]);extra.push(...hits.slice(1));
 }
 const seen=new Set<string>(),deduped:(SourceRef&{coverage:string})[]=[];
 for(const r of [...primary,...extra]){const key=`${r.noteId}:${r.start}:${r.end}`;if(!seen.has(key)){seen.add(key);deduped.push(r);}}
 return deduped;
}
