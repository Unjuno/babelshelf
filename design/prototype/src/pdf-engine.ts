import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {readOriginal,type OriginalAsset} from './original-assets';
import {buildPdfPageText} from './pdf-text';
import {readPdfPages} from './pdf-pages';
import type {OcrLanguage} from './ocr-assets';
const cmaps=import.meta.glob('../node_modules/pdfjs-dist/cmaps/*.bcmap',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const fonts=import.meta.glob('../node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const assets=new Map(Object.entries({...cmaps,...fonts}).map(([path,url])=>[path.split('/').at(-1)!,url]));
class LocalPdfData {async fetch({kind,filename}:{kind:string;filename:string}){if(!['cMapUrl','standardFontDataUrl'].includes(kind))throw Error('PDF resource unsupported');const path=assets.get(filename);if(!path)throw Error('PDF resource missing');const url=new URL(path,location.href);if(url.origin!==location.origin&&url.protocol!=='data:')throw Error('PDF resource not local');const r=await fetch(url.href,{credentials:'same-origin'});if(!r.ok)throw Error('PDF resource unavailable');return new Uint8Array(await r.arrayBuffer());}}
async function withPdf<T>(asset:OriginalAsset,signal:AbortSignal,work:(doc:any,api:typeof import('pdfjs-dist'))=>Promise<T>):Promise<T>{
 if(signal.aborted)throw Error('Stopped');const api=await import('pdfjs-dist');api.GlobalWorkerOptions.workerSrc=workerUrl;if(signal.aborted)throw Error('Stopped');
 const task=api.getDocument({data:readOriginal(asset).slice(),useWorkerFetch:false,BinaryDataFactory:LocalPdfData,cMapUrl:'local/',standardFontDataUrl:'local/',useWasm:false,enableXfa:false,disableFontFace:true,useSystemFonts:true,stopAtErrors:true,maxImageSize:4000000,canvasMaxAreaInBytes:16000000,verbosity:0});
 let destroying:Promise<void>|undefined;
 const destroy=()=>destroying??=Promise.resolve().then(()=>task.destroy()).catch(()=>{});
 const stop=()=>{void destroy();};signal.addEventListener('abort',stop,{once:true});try{const doc=await task.promise;if(signal.aborted)throw Error('Stopped');if(doc.numPages>5000)throw Error('PDF too long');return await work(doc,api);}catch(error){if(signal.aborted)throw Error('Stopped');throw error;}finally{signal.removeEventListener('abort',stop);await destroy();}
}
export async function extractPdf(asset:OriginalAsset,signal:AbortSignal,progress:(page:number,total:number)=>void,ocr?:{language:OcrLanguage;progress:(s:string)=>void;beforeOcr?:()=>Promise<void>}){
 return withPdf(asset,signal,async(doc,api)=>{
  let ocrSession:Awaited<ReturnType<typeof import('./ocr-engine').createOcrSession>>|undefined;
  try{
   return await readPdfPages(asset,doc.numPages,async number=>{
    const page=await doc.getPage(number);try{const viewport=page.getViewport({scale:1}),content=await page.getTextContent();
     return buildPdfPageText(number,viewport,content.items,api.Util.transform);
    }finally{page.cleanup();}
   },signal,progress,ocr?async number=>{
    ocr.progress('Page '+number+' / '+doc.numPages+' · Rendering');const page=await doc.getPage(number),canvas=document.createElement('canvas');let render:any;const stop=()=>render?.cancel();signal.addEventListener('abort',stop,{once:true});let bytes:Uint8Array,width:number,height:number;
    try{signal.throwIfAborted();const raw=page.getViewport({scale:1});if(!Number.isFinite(raw.width)||!Number.isFinite(raw.height)||raw.width<=0||raw.height<=0)throw Error('PDF page size invalid');const scale=Math.min(2.5,2000/raw.width,2800/raw.height),viewport=page.getViewport({scale});canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));
     render=page.render({canvas,viewport,background:'rgb(255,255,255)'});await render.promise;signal.throwIfAborted();
     const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF image conversion failed')),'image/png'));signal.throwIfAborted();
     width=canvas.width;height=canvas.height;bytes=new Uint8Array(await blob.arrayBuffer());signal.throwIfAborted();
    }catch(error){if(signal.aborted)throw Error('Stopped');throw error;}finally{signal.removeEventListener('abort',stop);canvas.width=0;canvas.height=0;page.cleanup();}
    const pageProgress=(label:string)=>ocr.progress('Page '+number+' / '+doc.numPages+' · '+label);
    if(!ocrSession){const {createOcrSession}=await import('./ocr-engine');ocrSession=await createOcrSession(ocr.language,signal,pageProgress);}
    return await ocrSession.recognize(bytes,width,height,signal,pageProgress);
   }:undefined,ocr?.beforeOcr);
  }finally{await ocrSession?.close();}
 });
}
export async function renderPdfPage(asset:OriginalAsset,number:number,regions:number[][],signal:AbortSignal){return withPdf(asset,signal,async doc=>{if(!Number.isInteger(number)||number<1||number>doc.numPages)throw Error('PDF page unavailable');const page=await doc.getPage(number),canvas=document.createElement('canvas');let render:any;const stop=()=>render?.cancel();signal.addEventListener('abort',stop,{once:true});try{signal.throwIfAborted();const raw=page.getViewport({scale:1});if(!Number.isFinite(raw.width)||!Number.isFinite(raw.height)||raw.width<=0||raw.height<=0)throw Error('PDF page size invalid');const scale=Math.min(1.5,1000/raw.width,1400/raw.height),viewport=page.getViewport({scale});canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));render=page.render({canvas,viewport});await render.promise;if(signal.aborted)throw Error('Stopped');const ctx=canvas.getContext('2d');if(!ctx)throw Error('PDF canvas unavailable');ctx.fillStyle='rgba(255,200,0,0.22)';ctx.strokeStyle='#886300';ctx.lineWidth=2;for(const [x,y,w,h] of regions){ctx.fillRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);ctx.strokeRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);}return {image:canvas.toDataURL('image/png'),pages:doc.numPages};}catch(error){if(signal.aborted)throw Error('Stopped');throw error;}finally{signal.removeEventListener('abort',stop);canvas.width=0;canvas.height=0;page.cleanup();}});}
