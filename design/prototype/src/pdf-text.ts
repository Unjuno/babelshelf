import {readOriginal,originalRef,type OriginalAsset} from './original-assets.ts';
import type {OriginalRef} from './original-ref-contract.ts';
import {ocrManifest,ocrModelPins,ocrFiles,type OcrLanguage} from './ocr-assets.ts';
// @ts-expect-error Canonical baseline is JavaScript.
import {createNote} from '../../../dist/core.js';
export const PDF_PROCESSOR='pdfjs-dist-6.4.299';
export const PDF_MAX_PAGES=40,PDF_MAX_TEXT=100000,PDF_MAX_REGIONS=10000;
export type PdfRegion={start:number;end:number;rect:number[]};
export type PdfOcr={processor:string;language:OcrLanguage;modelFiles:ReturnType<typeof ocrModelPins>;width:number;height:number};
export type PdfPage={page:number;text:string;regions:PdfRegion[];ocr?:PdfOcr};
export type PdfText={schema:1|2;processor:typeof PDF_PROCESSOR;original:OriginalRef;totalPages:number;status:'complete'|'partial';text:string;pages:(PdfPage&{start:number;end:number})[]};
export function sanitizePdfTextString(value:string):string{return value.replace(/\0/g,'').replace(/[\uD800-\uDFFF]/gu,'\uFFFD');}
export function buildPdfPageText(pageNumber:number,viewport:{width:number;height:number;transform:number[]},items:readonly any[],transform:(m1:number[],m2:number[])=>number[]):PdfPage{
 const validViewport=Number.isFinite(viewport?.width)&&Number.isFinite(viewport?.height)&&viewport.width>0&&viewport.height>0&&Array.isArray(viewport?.transform)&&viewport.transform.length>=6&&viewport.transform.slice(0,6).every(Number.isFinite);
 let text='';const regions:PdfRegion[]=[];
 for(const item of Array.isArray(items)?items:[]){
  if(typeof item?.str!=='string')continue;
  const str=sanitizePdfTextString(item.str),start=text.length;text+=str;const end=text.length;
  if(end>start&&validViewport&&regions.length<PDF_MAX_REGIONS&&Array.isArray(item.transform)&&item.transform.length>=6&&Number.isFinite(item.width)){
   const tr=transform(viewport.transform,item.transform),height=Math.max(1,Math.hypot(tr[2],tr[3])),x=Math.max(0,Math.min(.999,tr[4]/viewport.width)),y=Math.max(0,Math.min(.999,(tr[5]-height)/viewport.height)),w=Math.min(1-x,Math.abs(item.width)/viewport.width),h=Math.min(1-y,height/viewport.height);
   if(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0)regions.push({start,end,rect:[x,y,w,h]});
  }
  text+=item.hasEOL?'\n':' ';
 }
 text=text.trimEnd();
 const clamped:PdfRegion[]=[];
 for(const r of regions){const end=Math.min(r.end,text.length);if(r.start<end)clamped.push(end===r.end?r:{...r,end});}
 return {page:pageNumber,text,regions:clamped};
}
export function validatePdfOcr(v:PdfOcr){
 ocrFiles(v?.language);
 if(!v||Object.keys(v).sort().join(',')!=='height,language,modelFiles,processor,width'||v.processor!==ocrManifest.processor||JSON.stringify(v.modelFiles)!==JSON.stringify(ocrModelPins(v.language))||![v.width,v.height].every(n=>Number.isInteger(n)&&n>0&&n<=4096)||v.width*v.height>8000000)throw Error('PDF OCR metadata invalid');
}
export const isPdf=(a:{name:string;mime?:string;kind?:string})=>(!a.kind||a.kind==='file')&&(a.mime==='application/pdf'||/\.pdf$/i.test(a.name));
export function makePdfText(asset:OriginalAsset,totalPages:number,pages:PdfPage[]):PdfText {
 let cursor=0;const mapped=pages.map((p,i)=>{if(i)cursor+=2;const start=cursor;cursor+=p.text.length;return {...structuredClone(p),start,end:cursor};});
 const value:PdfText={schema:pages.some(p=>p.ocr!==undefined)?2:1,processor:PDF_PROCESSOR,original:originalRef(asset),totalPages,status:pages.length===totalPages?'complete':'partial',text:pages.map(p=>p.text).join('\n\n'),pages:mapped};validatePdfText(value,asset);return value;
}
export function validatePdfText(v:PdfText,asset:OriginalAsset){
 if(!v?.original)throw Error('PDF extraction metadata invalid');
 readOriginal(asset,v.original);
 if(!isPdf(asset)||![1,2].includes(v?.schema)||v.processor!==PDF_PROCESSOR||!Number.isInteger(v.totalPages)||v.totalPages<1||v.totalPages>5000||!Array.isArray(v.pages)||!v.pages.length||v.pages.length>Math.min(PDF_MAX_PAGES,v.totalPages)||v.status!==(v.pages.length===v.totalPages?'complete':'partial')||typeof v.text!=='string'||/[\uD800-\uDFFF]/u.test(v.text)||v.text.includes('\0')||v.text.length>PDF_MAX_TEXT)throw Error('PDF extraction metadata invalid');
 if(v.schema===1&&v.pages.some(p=>p?.ocr!==undefined)||v.schema===2&&!v.pages.some(p=>p?.ocr!==undefined))throw Error('PDF OCR schema invalid');
 for(const p of v.pages)if(p?.ocr!==undefined)validatePdfOcr(p.ocr);
 let cursor=0;for(const [i,p] of v.pages.entries()){if(i)cursor+=2;if(!p||typeof p!=='object'||p.page!==i+1||typeof p.text!=='string'||p.start!==cursor||p.end!==cursor+p.text.length||!Array.isArray(p.regions)||p.regions.length>PDF_MAX_REGIONS)throw Error('PDF page range invalid');cursor=p.end;for(const r of p.regions)if(!r||typeof r!=='object'||!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<0||r.end<=r.start||r.end>p.text.length||!Array.isArray(r.rect)||r.rect.length!==4||r.rect.some(x=>!Number.isFinite(x)||x<0||x>1)||r.rect[2]<=0||r.rect[3]<=0||r.rect[0]+r.rect[2]>1.00001||r.rect[1]+r.rect[3]>1.00001)throw Error('PDF text region invalid');}
 if(v.pages.map(p=>p.text).join('\n\n')!==v.text)throw Error('PDF extraction text invalid');
}
export function pdfTextNote(id:string,asset:OriginalAsset,v:PdfText){validatePdfText(v,asset);if(!v.text.trim())throw Error('No PDF text found');return {...createNote({path:'Attachments/PDF-'+id+'.md',title:asset.name+' text',body:v.text}),id,mediaSource:originalRef(asset),pdfText:structuredClone(v)};}
export function validatePdfLinks(notes:any[],runs:{key:string;value:any}[]){
 for(const n of notes)if(n.pdfText){
  const id=typeof n.mediaSource?.id==='string'&&n.mediaSource.id?n.mediaSource.id:'';
  const asset=id?runs.find(r=>r.value?.type==='original-asset'&&r.value.id===id)?.value:undefined;
  if(!asset||n.transcription||n.ocrText||n.visionText||n.originalAsset||n.id===asset.id)throw Error('PDF original unavailable');
  validatePdfText(n.pdfText,asset);
  if(JSON.stringify(n.mediaSource)!==JSON.stringify(n.pdfText.original)||!Array.isArray(n.revisions)||n.revisions[0]?.body!==n.pdfText.text)throw Error('PDF original text changed');
 }
}
export function pdfCitationPage(v:PdfText,body:string,revision:number,start:number,end:number,citedQuote?:string){
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>body.length)throw Error('Source range invalid');
 if(revision!==1||body!==v.text)return {page:1,label:'Original PDF · edited text',regions:[] as number[][]};
 const excerpt=body.slice(start,end),at=citedQuote?excerpt.indexOf(citedQuote):-1;if(citedQuote&&at>=0&&excerpt.indexOf(citedQuote,at+1)<0){start+=at;end=start+citedQuote.length;}
 const pages=v.pages.filter(p=>p.start<end&&p.end>start);if(!pages.length)return {page:1,label:'Original PDF · page unavailable',regions:[] as number[][]};const p=pages[0];return {page:p.page,label:(pages.length===1?'Page '+p.page:'Pages '+p.page+'–'+pages.at(-1)!.page)+(pages.some(page=>page.ocr)?' · OCR':''),regions:p.regions.filter(r=>p.start+r.start<end&&p.start+r.end>start).map(r=>r.rect)};
}
