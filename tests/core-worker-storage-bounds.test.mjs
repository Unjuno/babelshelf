import test from 'node:test';
import assert from 'node:assert/strict';
import {PreparedGgufAdapter} from '../dist/lfm-adapter.js';
import {db,closeDB} from '../dist/storage.js';

test('PreparedGgufAdapter rejects streamed native tool names exceeding 128 cumulative characters across chunks',async()=>{
 const model={id:'lfm3-test',engine:'wllama-lfm3',contextTokens:4096,file:{bytes:4,sha256:'0'.repeat(64)}};
 class FakeWllama{
  static getLibllamaVersion(){return 'test';}
  setCompat(){}
  async loadModel(){}
  getChatTemplate(){return '{{messages}}';}
  getLoadedContextInfo(){return {n_ctx:4096,metadata:{'general.architecture':'lfm3'}};}
  getWorkerResources(){return {compat:false,wasmPath:'default.wasm'};}
  async exit(){}
  async createChatCompletion(){
   return (async function*(){
    yield {choices:[{delta:{tool_calls:[{index:0,id:'call_1',function:{name:'a'.repeat(80),arguments:''}}]}}]};
    yield {choices:[{delta:{tool_calls:[{index:0,function:{name:'b'.repeat(49),arguments:'{}'}}]}}]};
   })();
  }
 }
 const adapter=new PreparedGgufAdapter({
  Wllama:FakeWllama,paths:{default:'default.wasm'},compat:{wasm:'compat.wasm',worker:'worker.js'},
  models:[model],architecture:'lfm3',isVerifiedFile:async()=>true
 });
 await adapter.load(new Blob([new Uint8Array(4)]),model.id,{backend:'cpu'});
 await assert.rejects(
  adapter.generate([{role:'user',content:'hi'}],{
   json:false,
   tools:[{type:'function',function:{name:'ok',parameters:{type:'object',properties:{}}}}]
  }),
  /Invalid native tool name/
 );
});

test('PreparedGgufAdapter.preflightBackend propagates caller abort signal during WebGPU adapter request',async()=>{
 const model={id:'lfm3-test',engine:'wllama-lfm3',contextTokens:4096,file:{bytes:4,sha256:'0'.repeat(64)}};
 const adapter=new PreparedGgufAdapter({
  Wllama:class{},paths:{default:'default.wasm'},compat:{wasm:'compat.wasm',worker:'worker.js'},
  models:[model],architecture:'lfm3'
 });
 const prevDescriptor=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 const controller=new AbortController();
 Object.defineProperty(globalThis,'navigator',{
  configurable:true,
  value:{gpu:{requestAdapter:()=>new Promise(()=>{})}}
 });
 try{
  const pending=adapter.preflightBackend('webgpu',controller.signal);
  controller.abort();
  await assert.rejects(pending,/Stopped|AbortError/);
 }finally{
  if(prevDescriptor)Object.defineProperty(globalThis,'navigator',prevDescriptor);
  else delete globalThis.navigator;
 }
});

test('storage db() coalesces concurrent reopens after a closed connection without leaking extra IDBDatabase opens',async()=>{
 const prevIDB=globalThis.indexedDB;
 let openCalls=0;
 const makeFakeDB=id=>{
  const listeners=new Map();
  return {
   id,
   objectStoreNames:{contains:()=>true},
   addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
   close(){for(const fn of listeners.get('close')??[])fn();}
  };
 };
 globalThis.indexedDB={
  open(){
   const current=++openCalls;
   const req={};
   queueMicrotask(()=>{req.result=makeFakeDB(current);req.onsuccess?.();});
   return req;
  }
 };
 try{
  const dbName='coalesce-test-'+Date.now();
  const first=await db(dbName);
  assert.equal(first.id,1);
  closeDB(first);
  const [a,b,c]=await Promise.all([db(dbName),db(dbName),db(dbName)]);
  assert.equal(a,b);
  assert.equal(b,c);
  assert.equal(a.id,2);
  assert.equal(openCalls,2,'concurrent callers after close must share a single openDB call');
 }finally{
  globalThis.indexedDB=prevIDB;
 }
});
