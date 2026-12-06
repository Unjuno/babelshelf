import assert from 'node:assert/strict';
import test from 'node:test';
import {createPinnedAssetStore} from '../src/pinned-text-assets.ts';

function fakeDirectory(entries){
 const files=new Map(entries);
 return {
  async getFileHandle(name){
   if(!files.has(name)){const error=Error('Not found');error.name='NotFoundError';throw error;}
   const bytes=files.get(name);
   return {async getFile(){return new File([bytes],name);}};
  },
  async removeEntry(name){files.delete(name);},
 };
}

const revision='1'.repeat(40);
const manifest={
 id:'multi-file-model',
 revision,
 runtime:{revision:'ort-1'},
 files:[
  {path:'config.json',url:`https://example.test/models/${revision}/config.json`,bytes:100,sha256:'a'.repeat(64)},
  {path:'onnx/model_quantized.onnx',url:`https://example.test/models/${revision}/onnx/model_quantized.onnx`,bytes:1000,sha256:'b'.repeat(64)},
  {path:'tokenizer.json',url:`https://example.test/models/${revision}/tokenizer.json`,bytes:400,sha256:'c'.repeat(64)},
 ],
};

test('multi-file status reports later partial assets even when an earlier pin is missing',async()=>{
 const dir=fakeDirectory([
  ['b'.repeat(64),new Uint8Array(250)],
 ]);
 const store=createPinnedAssetStore(manifest,{directory:async()=>dir,fetch:async()=>{throw Error('No network');}});
 assert.deepEqual(await store.status(new AbortController().signal),{
  filesPresent:false,
  partialBytes:250,
  expectedBytes:1000,
  incompleteAssets:1,
 });
});

test('multi-file status aggregates partialBytes, expectedBytes and incompleteAssets across all partial pins',async()=>{
 const dir=fakeDirectory([
  ['a'.repeat(64),new Uint8Array(40)],
  ['b'.repeat(64),new Uint8Array(250)],
  ['c'.repeat(64),new Uint8Array(400)],
 ]);
 const store=createPinnedAssetStore(manifest,{directory:async()=>dir,fetch:async()=>{throw Error('No network');}});
 assert.deepEqual(await store.status(new AbortController().signal),{
  filesPresent:false,
  partialBytes:290,
  expectedBytes:1100,
  incompleteAssets:2,
 });
});

test('multi-file status still counts later partial assets when an earlier pin is oversized',async()=>{
 const dir=fakeDirectory([
  ['a'.repeat(64),new Uint8Array(150)],
  ['b'.repeat(64),new Uint8Array(300)],
  ['c'.repeat(64),new Uint8Array(400)],
 ]);
 const store=createPinnedAssetStore(manifest,{directory:async()=>dir,fetch:async()=>{throw Error('No network');}});
 assert.deepEqual(await store.status(new AbortController().signal),{
  filesPresent:false,
  partialBytes:300,
  expectedBytes:1000,
  incompleteAssets:1,
 });
});

test('multi-file status returns filesPresent true only when every pin matches exact byte length',async()=>{
 const dir=fakeDirectory([
  ['a'.repeat(64),new Uint8Array(100)],
  ['b'.repeat(64),new Uint8Array(1000)],
  ['c'.repeat(64),new Uint8Array(400)],
 ]);
 const store=createPinnedAssetStore(manifest,{directory:async()=>dir,fetch:async()=>{throw Error('No network');}});
 assert.deepEqual(await store.status(new AbortController().signal),{filesPresent:true});
});

test('multi-file status propagates non-NotFoundError storage failures',async()=>{
 const dir={
  async getFileHandle(){const error=Error('Storage read error');error.name='NotReadableError';throw error;},
  async removeEntry(){},
 };
 const store=createPinnedAssetStore(manifest,{directory:async()=>dir,fetch:async()=>{throw Error('No network');}});
 await assert.rejects(()=>store.status(new AbortController().signal),{name:'NotReadableError'});
});
