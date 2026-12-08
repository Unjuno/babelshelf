import test from 'node:test';
import assert from 'node:assert/strict';
import {applyLocalFont,createLocalFontStore} from '../src/local-fonts.ts';

function memoryDirectory(){
 const files=new Map();
 let writeCount=0;
 return {
  files,
  get writeCount(){return writeCount;},
  async getFileHandle(name,{create=false}={}){
   if(!files.has(name)&&!create)throw Error('Missing file');
   return {
    async getFile(){if(!files.has(name))throw Error('Missing file');return files.get(name);},
    async createWritable(){
     writeCount++;
     const chunks=[];
     return new WritableStream({write(chunk){chunks.push(new Uint8Array(chunk));},close(){files.set(name,new Blob(chunks));}});
    },
   };
  },
  async removeEntry(name){if(!files.delete(name))throw Error('Missing file');},
 };
}

test('localFontStore.read reads file.arrayBuffer() once and returns the verified buffer without double allocation',async()=>{
 const directory=memoryDirectory(),store=createLocalFontStore({directory:async()=>directory});
 const payload=new Uint8Array([0,1,0,0,9,8,7,6]);
 const font=await store.import(new File([payload],'SingleRead.ttf'));

 let arrayBufferCalls=0;
 const storedBlob=directory.files.get(font.sha256);
 const origArrayBuffer=storedBlob.arrayBuffer.bind(storedBlob);
 storedBlob.arrayBuffer=async()=>{arrayBufferCalls++;return origArrayBuffer();};

 const result=await store.read(font);
 assert.equal(arrayBufferCalls,1,'read() must call file.arrayBuffer() exactly once');
 assert.deepEqual(new Uint8Array(result),payload);
});

test('localFontStore.import reuses an already-verified OPFS file without overwriting or deleting it',async()=>{
 const directory=memoryDirectory(),store=createLocalFontStore({directory:async()=>directory});
 const payload=new Uint8Array([0,1,0,0,5,4,3,2]);
 const first=await store.import(new File([payload],'Reuse.ttf'));
 assert.equal(directory.writeCount,1);

 const second=await store.import(new File([payload],'Reuse Renamed.ttf'));
 assert.equal(second.sha256,first.sha256);
 assert.equal(second.label,'Reuse Renamed');
 assert.equal(directory.writeCount,1,'re-importing identical verified bytes must reuse OPFS file without rewriting');
});

test('applyLocalFont rejects malformed sha256, falls back to system font on load failure, and guards stale load failures by generation',async()=>{
 const prevDocument=globalThis.document,prevFontFace=globalThis.FontFace;
 const props=new Map(),fonts=new Set();
 const loadControllers=[];
 globalThis.document={
  documentElement:{style:{setProperty:(k,v)=>props.set(k,v)}},
  fonts
 };
 globalThis.FontFace=class{
  constructor(family,source){this.family=family;this.source=source;}
  load(){return new Promise((resolve,reject)=>{loadControllers.push({family:this.family,resolve,reject});});}
 };
 try{
  const validHash='a'.repeat(64);
  const secondHash='b'.repeat(64);

  // 1. Malformed sha256 falls back to system font without adding FontFace
  applyLocalFont({id:'font-bad',label:'Bad',format:'ttf',bytes:8,sha256:'bad";color:red'},new ArrayBuffer(8));
  assert.equal(fonts.size,0);
  assert.ok(!props.get('--app-font-family').includes('bad'));

  // 2. Load failure on current generation restores system font
  applyLocalFont({id:'font-'+validHash,label:'Good',format:'ttf',bytes:8,sha256:validHash},new ArrayBuffer(8));
  assert.ok(props.get('--app-font-family').includes('babelshelf-'+validHash));
  loadControllers[0].reject(Error('decode failed'));
  await new Promise(r=>setImmediate(r));
  assert.equal(fonts.size,0);
  assert.ok(!props.get('--app-font-family').includes('babelshelf-'+validHash));

  // 3. Stale load failure does not overwrite a newer applied font
  applyLocalFont({id:'font-'+validHash,label:'First',format:'ttf',bytes:8,sha256:validHash},new ArrayBuffer(8));
  applyLocalFont({id:'font-'+secondHash,label:'Second',format:'ttf',bytes:8,sha256:secondHash},new ArrayBuffer(8));
  loadControllers[1].reject(Error('stale decode failed'));
  await new Promise(r=>setImmediate(r));
  assert.ok(props.get('--app-font-family').includes('babelshelf-'+secondHash),'stale load failure must not reset newer font');
 }finally{
  globalThis.document=prevDocument;
  globalThis.FontFace=prevFontFace;
 }
});
