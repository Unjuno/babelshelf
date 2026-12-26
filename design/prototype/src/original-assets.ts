// Immutable originals. Decoding/playback is not OCR, transcription or model understanding.
// @ts-expect-error Shared baseline is JavaScript.
import {createNote} from '../../../dist/core.js';
// @ts-expect-error Shared hash is JavaScript.
import {SHA256} from '../../../dist/sha256.js';
import {memoryFilePath} from './memory-paths.ts';
import type {OriginalRef} from './original-ref-contract.ts';
export type OriginalKind='text'|'image'|'audio'|'video'|'file';
export type OriginalAsset={schema:1;type:'original-asset';id:string;revision:1;name:string;mime:string;kind:OriginalKind;bytes:number;sha256:string;createdAt:string;data:string};
export const MAX_ORIGINAL_BYTES=32*1024*1024;
export const MAX_ATTACHMENT_BATCH_BYTES=64*1024*1024;
const MAX_TEXT_BYTES=1024*1024;
export const ORIGINAL_KEY_PREFIX='ui-v1-original-';
export const originalKey=(id:string)=>ORIGINAL_KEY_PREFIX+id;
export const originalRef=(a:OriginalAsset):OriginalRef=>({id:a.id,revision:a.revision,sha256:a.sha256});
export const TEXT_ATTACHMENT_ACCEPT='.txt,.md,.csv,.tsv,.json,.jsonl,.ndjson,.log,.yaml,.yml,.toml,.ini';
// File.type is advisory and can include charset/codecs parameters. New records
// store the MIME essence; immutable bytes still determine actual readability.
export const originalMime=(type:string)=>type.split(';',1)[0].trim().toLowerCase()||'application/octet-stream';
const additionalText=/\.(csv|tsv|json|jsonl|ndjson|log|yaml|yml|toml|ini)$/i;
export function originalKind(name:string,mime:string):OriginalKind{return additionalText.test(name)?'text':legacyOriginalKind(name,mime);}
// Historical classification remains valid for immutable retained originals.
function legacyOriginalKind(name:string,mime:string):OriginalKind{
 if(/\.(txt|md)$/i.test(name))return 'text';
 if(/\.(svgz?|html?|xml)$/i.test(name))return 'file';
 if(['image/png','image/jpeg','image/gif','image/webp','image/avif','image/bmp'].includes(mime))return 'image';
 if(mime.startsWith('audio/'))return 'audio';if(mime.startsWith('video/'))return 'video';return 'file';
}
const hash=(bytes:Uint8Array)=>new SHA256().update(bytes).hex();
function base64(bytes:Uint8Array){let result='';for(let i=0;i<bytes.length;i+=49152)result+=btoa(String.fromCharCode(...bytes.subarray(i,i+49152)));return result;}
function decode(data:string,bytes:number){
 if(data.length!==Math.ceil(bytes/3)*4||/[^a-zA-Z0-9+/=]/.test(data))throw Error('Original bytes invalid');
 const out=new Uint8Array(bytes);let offset=0;
 try{for(let i=0;i<data.length;i+=65536){const part=atob(data.slice(i,i+65536));if(offset+part.length>bytes)throw Error();for(let j=0;j<part.length;j++)out[offset++]=part.charCodeAt(j);}}catch{throw Error('Original encoding invalid');}
 if(offset!==bytes)throw Error('Original size invalid');return out;
}
export function checkAttachmentBatch(files:{size:number}[]){
 if(files.length>16)throw Error('Maximum 16 attachments');if(files.some(f=>!Number.isSafeInteger(f.size)||f.size<0||f.size>MAX_ORIGINAL_BYTES)||files.reduce((sum,f)=>sum+f.size,0)>MAX_ATTACHMENT_BATCH_BYTES)throw Error('Attachment too large · 32 MiB per file / 64 MiB total');
}
export async function prepareOriginal(file:File,id:string=crypto.randomUUID()):Promise<OriginalAsset>{
 checkAttachmentBatch([file]);const bytes=new Uint8Array(await file.arrayBuffer()),mime=originalMime(file.type);
 const asset:OriginalAsset={schema:1,type:'original-asset',id,revision:1,name:file.name,mime,kind:originalKind(file.name,mime),bytes:bytes.length,sha256:hash(bytes),createdAt:new Date().toISOString(),data:base64(bytes)};
 readOriginal(asset);return asset;
}
function checkOriginalRef(asset:OriginalAsset,ref?:OriginalRef,error='Original identity changed'){
 if(ref&&(ref.id!==asset.id||ref.revision!==asset.revision||ref.sha256!==asset.sha256))throw Error(error);
}
export function readOriginal(asset:OriginalAsset,ref?:OriginalRef):Uint8Array{
 if(!asset||asset.schema!==1||asset.type!=='original-asset'||typeof asset.id!=='string'||!asset.id||asset.id.length>128||asset.revision!==1||typeof asset.name!=='string'||!asset.name||asset.name.length>1024||typeof asset.mime!=='string'||! /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(asset.mime)||(asset.kind!==originalKind(asset.name,asset.mime)&&asset.kind!==legacyOriginalKind(asset.name,asset.mime))||!Number.isSafeInteger(asset.bytes)||asset.bytes<0||asset.bytes>MAX_ORIGINAL_BYTES||typeof asset.data!=='string'||typeof asset.createdAt!=='string'||!Number.isFinite(Date.parse(asset.createdAt))||typeof asset.sha256!=='string'||! /^[a-f0-9]{64}$/.test(asset.sha256))throw Error('Original metadata invalid');
 checkOriginalRef(asset,ref);
 const bytes=decode(asset.data,asset.bytes);if(hash(bytes)!==asset.sha256)throw Error('Original verification failed');return bytes;
}
export function originalText(asset:OriginalAsset,bytes?:Uint8Array):{status:string;text?:string}{
 if(asset.kind!=='text')return {status:asset.kind==='file'?((asset.mime==='application/pdf'||/\.pdf$/i.test(asset.name))?'PDF original':'Unsupported'):asset.kind==='image'&&['image/png','image/jpeg'].includes(asset.mime)?'Image original':'Analysis not prepared'};
 const raw=bytes??readOriginal(asset);
 if(raw.length>MAX_TEXT_BYTES)return {status:'Text too large'};
 try{const text=new TextDecoder('utf-8',{fatal:true}).decode(raw);if(text.includes('\0'))throw Error();return {status:'Text available',text};}catch{return {status:'Read failed'};}
}
function originalNoteWithBytes(asset:OriginalAsset,bytes?:Uint8Array){
 const decoded=originalText(asset,bytes),base=asset.name.replace(/\.[^.]*$/,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/[. ]+$/g,'').slice(0,96)||'Original',path=memoryFilePath('Attachments',base+'-'+asset.id.slice(0,8)),note=createNote({path,title:asset.name,body:decoded.text??''});
 return {...note,id:asset.id,originalAsset:originalRef(asset),importedFrom:{name:asset.name,bytes:asset.bytes},...(decoded.text!==undefined?{attachmentText:{assetId:asset.id,assetRevision:1,sha256:asset.sha256,processor:'utf-8-textdecoder-v1',status:'complete',start:0,end:asset.bytes,unit:'bytes',noteRevision:1}}:{})};
}
export function originalNote(asset:OriginalAsset){return originalNoteWithBytes(asset);}
type RunRow={key:string;value:any};

// A validation pass owns these snapshots. Neither raw bytes nor validation state
// are written back to the caller, persisted, or shared with the next pass.
export class OriginalLinkIndex{
 readonly notesById:ReadonlyMap<string,any>;
 readonly #assets=new Map<string,OriginalAsset>();

 constructor(notes:any[],runs:RunRow[]){
  const byId=new Map<string,any>();
  for(const n of notes)if(n&&typeof n.id==='string'&&!byId.has(n.id))byId.set(n.id,n);
  this.notesById=byId;
  for(const {key,value} of runs){
   if(!key.startsWith(ORIGINAL_KEY_PREFIX)&&value?.type!=='original-asset')continue;
   const asset=Object.freeze({...value}) as OriginalAsset;
   const bytes=readOriginal(asset);
   if(key!==originalKey(asset.id)||this.#assets.has(asset.id))throw Error('Original storage identity invalid');
   this.#assets.set(asset.id,asset);
   const n=byId.get(asset.id);
   if(n?.originalAsset){
    const original=originalNoteWithBytes(asset,bytes);
    if(JSON.stringify(n.attachmentText)!==JSON.stringify(original.attachmentText)||n.revisions[0].body!==original.revisions[0].body)throw Error('Original text provenance invalid');
   }
  }
 }

 get(id:string){return this.#assets.get(id);}

 resolve(ref:OriginalRef){
  const asset=this.#assets.get(ref?.id);
  if(!asset)throw Error('Original unavailable');
  checkOriginalRef(asset,ref,'Original reference invalid');
  return asset;
 }

 checkOriginalNotes(){
  for(const asset of this.#assets.values()){
   if(this.notesById.get(asset.id)?.originalAsset?.id!==asset.id)throw Error('Original note unavailable');
  }
 }

 static verify(asset:OriginalAsset,ref:OriginalRef|undefined,index?:OriginalLinkIndex){
  if(index&&index.#assets.get(asset.id)===asset)checkOriginalRef(asset,ref);
  else readOriginal(asset,ref);
 }
}

export function validateOriginalLinks(notes:any[],settings:{key:string;value:any}[],runs:RunRow[]){
 const index=new OriginalLinkIndex(notes,runs);
 index.checkOriginalNotes();
 for(const n of notes)if(n.originalAsset&&n.id!==index.resolve(n.originalAsset).id)throw Error('Original note identity invalid');
 for(const {key,value} of settings)if(key==='ui-v1-dialogue'||key.startsWith('ui-v1-conversation:')){
  for(const turn of value.turns??[])for(const a of turn.attachments??[])if(a.asset){
   const original=index.resolve(a.asset);
   if(a.id!==original.id||a.name!==original.name||a.kind!==original.kind)throw Error('Attachment identity invalid');
  }
 }
 return index;
}
