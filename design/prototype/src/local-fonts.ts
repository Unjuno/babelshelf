import {MAX_LOCAL_FONT_BYTES,type LocalFont,type LocalFontFormat} from './local-font-contract.ts';
type FontIo={directory:()=>Promise<FileSystemDirectoryHandle>};
const defaultIo:FontIo={directory:async()=>await(await navigator.storage.getDirectory()).getDirectoryHandle('babelshelf-local-fonts-v1',{create:true})};
const SYSTEM_FONT_STACK='Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
let applyGeneration=0;

function formatFromBytes(bytes:Uint8Array):LocalFontFormat{
 const tag=String.fromCharCode(...bytes.subarray(0,4));
 if(tag==='wOF2')return 'woff2';
 if(tag==='wOFF')return 'woff';
 if(tag==='OTTO')return 'otf';
 if(bytes[0]===0&&bytes[1]===1&&bytes[2]===0&&bytes[3]===0)return 'ttf';
 throw Error('Unsupported font file');
}
function labelFromName(name:string){return name.replace(/\.[^.]+$/,'').replace(/[\u0000-\u001f<>"'`]/g,' ').replace(/\s+/g,' ').trim().slice(0,128)||'Local font';}
async function sha256Buffer(buffer:ArrayBuffer){const digest=await crypto.subtle.digest('SHA-256',buffer);return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');}
export function createLocalFontStore(io:FontIo=defaultIo){
 return {
  async import(file:File){
   if(!(file instanceof Blob)||file.size<4||file.size>MAX_LOCAL_FONT_BYTES)throw Error('Font must be 4 bytes to 20 MB');
   const buffer=await file.arrayBuffer();
   if(buffer.byteLength<4||buffer.byteLength>MAX_LOCAL_FONT_BYTES)throw Error('Font must be 4 bytes to 20 MB');
   const format=formatFromBytes(new Uint8Array(buffer,0,4)),hash=await sha256Buffer(buffer),id='font-'+hash;
   const dir=await io.directory();
   let existedVerified=false;
   try{
    const existing=await(await dir.getFileHandle(hash)).getFile();
    if(existing.size===buffer.byteLength&&await sha256Buffer(await existing.arrayBuffer())===hash)existedVerified=true;
   }catch{}
   if(!existedVerified){
    const handle=await dir.getFileHandle(hash,{create:true}),writer=await handle.createWritable();
    try{await new Blob([buffer]).stream().pipeTo(writer);}catch(error){await writer.abort().catch(()=>{});throw error;}
    const stored=await(await dir.getFileHandle(hash)).getFile();
    const storedBuffer=await stored.arrayBuffer();
    if(storedBuffer.byteLength!==buffer.byteLength||await sha256Buffer(storedBuffer)!==hash){await dir.removeEntry(hash).catch(()=>{});throw Error('Font verification failed');}
   }
   return {id,label:labelFromName(file.name),format,bytes:buffer.byteLength,sha256:hash} satisfies LocalFont;
  },
  async read(font:LocalFont){
   if(!/^font-[a-f0-9]{64}$/.test(font.id)||font.sha256!==font.id.slice(5))throw Error('Invalid font reference');
   const dir=await io.directory(),file=await(await dir.getFileHandle(font.sha256)).getFile();
   if(file.size!==font.bytes)throw Error('Font verification failed');
   const buffer=await file.arrayBuffer();
   if(buffer.byteLength!==font.bytes||await sha256Buffer(buffer)!==font.sha256)throw Error('Font verification failed');
   return buffer;
  },
  async remove(font:LocalFont){
   if(!/^font-[a-f0-9]{64}$/.test(font.id)||font.sha256!==font.id.slice(5))throw Error('Invalid font reference');
   await(await io.directory()).removeEntry(font.sha256);
  },
 };
}
export const localFontStore=createLocalFontStore();

export function applyLocalFont(font:LocalFont|undefined,bytes?:ArrayBuffer){
 const generation=++applyGeneration;
 const root=document.documentElement;
 for(const existing of [...document.fonts])if(existing.family.startsWith('babelshelf-'))document.fonts.delete(existing);
 const valid=font&&bytes&&/^font-[a-f0-9]{64}$/.test(font.id)&&font.sha256===font.id.slice(5)?font:undefined;
 if(!valid){root.style.setProperty('--app-font-family',SYSTEM_FONT_STACK);return;}
 const key='babelshelf-'+valid.sha256;
 const face=new FontFace(key,bytes!);
 document.fonts.add(face);
 root.style.setProperty('--app-font-family',`"${key}", Inter, ui-sans-serif, system-ui, sans-serif`);
 void face.load().catch(()=>{document.fonts.delete(face);if(generation===applyGeneration)root.style.setProperty('--app-font-family',SYSTEM_FONT_STACK);});
}
