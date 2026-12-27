import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {readFile} from 'node:fs/promises';
import {prepareOriginal} from '../src/original-assets.ts';
import {imageHeader,rasterizeImage} from '../src/ocr-raster.ts';
import {semanticEmbeddingManifest} from '../src/semantic-embedding-manifest.ts';
import {createSemanticSearchRuntime} from '../src/semantic-search-runtime.ts';
import {chunkSemanticText} from '../src/semantic-search-core.ts';
import {createSemanticIndexStore} from '../src/semantic-index-store.ts';

test('ocr-raster imageHeader rejects truncated 0xFF-padded JPEGs cleanly without RangeError',()=>{
 assert.throws(
  ()=>imageHeader(new Uint8Array([0xFF,0xD8,0xFF,0xFF,0xFF,0xFF]),'image/jpeg'),
  /Unsupported image/
 );
 assert.throws(
  ()=>imageHeader(new Uint8Array([0xFF,0xD8,0xFF,0xFF,0xE0,0x00]),'image/jpeg'),
  /Unsupported image/
 );
});

test('ocr-raster rasterizeImage shrinks canvas backing store and closes bitmap on both success and failure',async()=>{
 const pngHeader=new Uint8Array(24);
 pngHeader.set([137,80,78,71,13,10,26,10],0);
 const view=new DataView(pngHeader.buffer);
 view.setUint32(16,4);
 view.setUint32(20,4);
 const asset=await prepareOriginal(new File([pngHeader],'test.png',{type:'image/png'}));

 const savedCreateBitmap=globalThis.createImageBitmap,savedDocument=globalThis.document;
 let closed=0,lastCanvas=null,failToBlob=false;
 globalThis.createImageBitmap=async()=>({width:4,height:4,close(){closed++;}});
 globalThis.document={
  createElement(tag){
   assert.equal(tag,'canvas');
   lastCanvas={
    width:0,height:0,
    getContext(){return {fillStyle:'',fillRect(){},drawImage(){}};},
    toBlob(cb){cb(failToBlob?null:new Blob([new Uint8Array([1,2,3])],{type:'image/png'}));}
   };
   return lastCanvas;
  }
 };
 try{
  await rasterizeImage(asset,new AbortController().signal);
  assert.equal(closed,1);
  assert.equal(lastCanvas.width,1,'canvas width must be shrunk to 1 in finally');
  assert.equal(lastCanvas.height,1,'canvas height must be shrunk to 1 in finally');

  failToBlob=true;
  await assert.rejects(()=>rasterizeImage(asset,new AbortController().signal),/Image conversion failed/);
  assert.equal(closed,2);
  assert.equal(lastCanvas.width,1);
  assert.equal(lastCanvas.height,1);
 }finally{
  globalThis.createImageBitmap=savedCreateBitmap;
  globalThis.document=savedDocument;
 }
});

test('semantic-search-runtime indexStatus detects unindexed new notes and excludes protected notes',async()=>{
 let notes=[{id:'n1',path:'Notes/a.md',body:'First indexed note content',version:1}];
 const runtime=createSemanticSearchRuntime({views:async()=>notes},semanticEmbeddingManifest.id);
 const store=createSemanticIndexStore();
 try{
  // Before any index exists, needsUpdate is false so UI shows "not built"
  let status=await runtime.indexStatus();
  assert.equal(status.sources,0);
  assert.equal(status.needsUpdate,false);

  // Seed one valid derived vector for n1
  await store.replaceNote(runtime.modelRevision,'n1',1,[{
   modelRevision:runtime.modelRevision,noteId:'n1',revision:1,start:0,end:26,vector:new Float32Array([1,0])
  }]);
  status=await runtime.indexStatus();
  assert.equal(status.sources,1);
  assert.equal(status.chunks,1);
  assert.equal(status.needsUpdate,false);

  // Adding a new non-empty eligible note sets needsUpdate: true
  notes=[
   {id:'n1',path:'Notes/a.md',body:'First indexed note content',version:1},
   {id:'n2',path:'Notes/b.md',body:'Second brand new note',version:1}
  ];
  status=await runtime.indexStatus();
  assert.equal(status.sources,1);
  assert.equal(status.needsUpdate,true,'newly added unindexed note must trigger needsUpdate');

  // Marking n1 as protected excludes it from valid sources and requires rebuild
  notes=[{id:'n1',path:'Notes/a.md',body:'First indexed note content',version:1,protected:true}];
  status=await runtime.indexStatus();
  assert.equal(status.sources,0,'protected note must not count as active indexed source');
  assert.equal(status.chunks,0);
  assert.equal(status.needsUpdate,true,'stale protected note vector must trigger needsUpdate');
 }finally{
  await runtime.removeDerivedIndex();
  await store.close();
  await runtime.close();
 }
});

test('SemanticSearchSettings aborts operation on unmount and PdfPreview forwards AbortSignal and resets stale page',async()=>{
 const settingsSrc=await readFile(new URL('../src/SemanticSearchSettings.tsx',import.meta.url),'utf8');
 assert.ok(settingsSrc.includes('mounted.current=false;operation.current?.abort()'));
 const pdfSrc=await readFile(new URL('../src/PdfPreview.tsx',import.meta.url),'utf8');
 assert.ok(pdfSrc.includes("verifyProductRuntimeAssets('pdf',{signal:controller.signal})"));
 assert.ok(pdfSrc.includes('const activePage=sourceChanged?initialPage:page'));
});

test('Search refuses to report an incomplete or shifted current revision as ready',async()=>{
 const note={id:'range-check',path:'Notes/long.md',body:'mango '.repeat(400),version:3};
 const runtime=createSemanticSearchRuntime({views:async()=>[note]},semanticEmbeddingManifest.id);
 const store=createSemanticIndexStore();
 const rows=chunkSemanticText({...note,title:'long'}).map(({start,end})=>({
  modelRevision:runtime.modelRevision,noteId:note.id,revision:note.version,start,end,vector:new Float32Array([1,0])
 }));
 assert.ok(rows.length>1);
 try{
  for(const records of [rows.slice(1),[{...rows[0],end:rows[0].end-1},...rows.slice(1)]]){
   await store.replaceNote(runtime.modelRevision,note.id,note.version,records);
   assert.equal((await runtime.indexStatus()).needsUpdate,true);
  }
  await store.replaceNote(runtime.modelRevision,note.id,note.version,rows);
  assert.deepEqual(await runtime.indexStatus(),{sources:1,chunks:rows.length,needsUpdate:false});
 }finally{
  await runtime.removeDerivedIndex();
  await store.close();
  await runtime.close();
 }
});
