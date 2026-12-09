import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createPinnedFileSnapshots} from '../dist/pinned-file-snapshots.js';
import {validateLocalModel,inspectLocalModel} from '../dist/local-models.js';
import {nativeAnswerPreview,createNativeAnswerPreview} from '../dist/native-answer-preview.js';
import {Lfm3Adapter} from '../dist/lfm-adapter.js';
import {writeOpfsRange} from '../design/prototype/src/opfs-range-writer.ts';
import {createPinnedAssetStore} from '../design/prototype/src/pinned-text-assets.ts';

async function sha256(file){return createHash('sha256').update(Buffer.from(await file.arrayBuffer())).digest('hex');}

function buildMinimalGGUF(name){
 const enc=new TextEncoder();
 const parts=[];
 const pushU32=v=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,v,true);parts.push(b);};
 const pushU64=v=>{const b=new Uint8Array(8);new DataView(b.buffer).setBigUint64(0,BigInt(v),true);parts.push(b);};
 const pushStr=s=>{const b=enc.encode(s);pushU64(b.length);parts.push(b);};
 const kvStr=(k,v)=>{pushStr(k);pushU32(8);pushStr(v);};
 const kvU32=(k,v)=>{pushStr(k);pushU32(4);pushU32(v);};
 const kvArrStr=(k,arr)=>{pushStr(k);pushU32(9);pushU32(8);pushU64(arr.length);for(const s of arr)pushStr(s);};

 parts.push(enc.encode('GGUF'));
 pushU32(3); // version
 pushU64(1); // tensorCount
 pushU64(6); // kvCount
 kvStr('general.architecture','lfm3');
 kvStr('general.name',name);
 kvU32('lfm3.context_length',8192);
 kvStr('tokenizer.ggml.model','gpt2');
 kvStr('tokenizer.chat_template','{{ messages }}');
 kvArrStr('tokenizer.ggml.tokens',['a','b']);
 // tensor info: 1D F32 tensor of length 4 (16 bytes)
 pushStr('tok_embd.weight');
 pushU32(1); // n_dims
 pushU64(4); // dim[0]
 pushU32(0); // F32
 pushU64(0); // offset
 const headerLen=parts.reduce((sum,p)=>sum+p.length,0);
 const pad=(32-(headerLen%32))%32;
 if(pad)parts.push(new Uint8Array(pad));
 parts.push(new Uint8Array(16)); // tensor data
 const total=parts.reduce((sum,p)=>sum+p.length,0);
 const out=new Uint8Array(total);
 let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}
 return new File([out],'fixture.gguf');
}

test('pinned-file-snapshots invalidates poisoned cache entries on size, digest, or hash errors',async()=>{
 const good=new File(['good-model-bytes'],'model.gguf');
 const expected={bytes:good.size,sha256:await sha256(good)};
 const shortBad=new File(['bad'],'model.gguf');
 const tampered=new File(['evil-model-bytes'],'model.gguf');
 let current=shortBad,reads=0,failHash=false;
 const cache=createPinnedFileSnapshots({
  read:async()=>{reads++;return current;},
  hash:async f=>{if(failHash)throw Error('I/O read error');return sha256(f);}
 });

 await assert.rejects(cache.verify('m',expected),/size mismatch/);
 current=tampered;
 await assert.rejects(cache.verify('m',expected),/integrity mismatch/);
 current=good;failHash=true;
 await assert.rejects(cache.verify('m',expected),/I\/O read error/);
 failHash=false;
 assert.equal(await cache.verify('m',expected),good);
 assert.equal(reads,4);
 // Subsequent verify reuses verified snapshot without re-reading
 assert.equal(await cache.verify('m',expected),good);
 assert.equal(reads,4);
});

test('validateLocalModel throws validation error instead of raw TypeError when engine is undefined',()=>{
 const digest='a'.repeat(64);
 const badRecord={
  id:'local-'+digest,
  label:'Unsupported model',
  role:'text',
  engine:undefined,
  revision:'sha256:'+digest,
  file:{bytes:1000,sha256:digest},
  contextTokens:2048,
  inspection:{
   format:'GGUF',version:3,bytes:1000,name:'Unsupported',architecture:'llama',
   contextLength:4096,tokenizer:'gpt2',chatTemplate:true,tokenCount:1024,
   tensorCount:1,tensorTypes:[0],tensorExtentsChecked:true,dataOffset:512
  }
 };
 assert.throws(()=>validateLocalModel(badRecord),/Invalid local model record/);
});

test('inspectLocalModel sanitizes whitespace, NUL, and surrogate-pair boundary GGUF names',async()=>{
 const wsFile=buildMinimalGGUF('   \t\n  ');
 const wsRecord=await inspectLocalModel(wsFile);
 assert.equal(wsRecord.label,'Local model');

 const nulFile=buildMinimalGGUF('LFM3\0Model');
 const nulRecord=await inspectLocalModel(nulFile);
 assert.equal(nulRecord.label,'LFM3Model');

 // 99 ASCII chars + 1 emoji (2 UTF-16 code units -> index 99..100 would split surrogate with .slice(0,100))
 const boundaryName='a'.repeat(99)+'😀'+'tail';
 const boundaryFile=buildMinimalGGUF(boundaryName);
 const boundaryRecord=await inspectLocalModel(boundaryFile);
 assert.equal(boundaryRecord.label,'a'.repeat(99));
 assert.ok(boundaryRecord.label.length<=100);
});

test('createNativeAnswerPreview matches nativeAnswerPreview on every prefix and streams large payloads fast',async()=>{
 const answer='日本語 "quote"\n😀 \\slash\\ end';
 const fullJson=JSON.stringify({reply:{status:'answered',answer,sources:[]}});
 const nextPreview=createNativeAnswerPreview();
 const call={id:'call-1',name:'finish_answer',arguments:''};
 const calls=new Map([[0,call]]);

 for(let i=0;i<=fullJson.length;i++){
  call.arguments=fullJson.slice(0,i);
  const inc=nextPreview(calls);
  const full=nativeAnswerPreview(calls);
  assert.equal(inc,full,`mismatch at prefix length ${i}`);
 }

 // Malformed tail after valid answer prefix must still be rejected
 const nextMalformed=createNativeAnswerPreview();
 const badCall={id:'call-1',name:'finish_answer',arguments:'{"reply":{"answer":"ok'};
 const badCalls=new Map([[0,badCall]]);
 assert.equal(nextMalformed(badCalls),'ok');
 badCall.arguments='{"reply":{"answer":"ok","answer":"dup"}}';
 assert.equal(nextMalformed(badCalls),'');

 // Large (~20KB) streaming payload via Lfm3Adapter
 const largeText='word '.repeat(4000);
 const largeJson=JSON.stringify({reply:{status:'answered',answer:largeText,sources:[]}});
 const chunkSize=16;
 const adapter=new Lfm3Adapter({Wllama:class{},paths:{default:'wasm'},compat:{wasm:'compat',worker:{code:''}},models:[]});
 adapter.loaded='local';
 adapter.runtime={createChatCompletion:async()=> (async function*(){
  for(let i=0;i<largeJson.length;i+=chunkSize){
   yield {choices:[{delta:{tool_calls:[{index:0,...(i===0?{id:'c1',function:{name:'finish_answer',arguments:largeJson.slice(0,chunkSize)}}:{function:{arguments:largeJson.slice(i,i+chunkSize)}})}]}}]};
  }
 })()};
 let lastSeen='';
 const started=performance.now();
 const result=await adapter.generate([{role:'user',content:'long'}],{
  json:false,
  tools:[{type:'function',function:{name:'finish_answer',parameters:{type:'object'}}}],
  maxTokens:256,
  onAnswerPreview:text=>{lastSeen=text;}
 });
 const elapsed=performance.now()-started;
 assert.equal(result.toolCalls[0].arguments.reply.answer,largeText);
 assert.equal(lastSeen,largeText);
 assert.ok(elapsed<2000,`expected linear preview streaming, took ${elapsed.toFixed(1)}ms`);
});

test('model-worker guards against WebGPU device-lost race, cache poisoning, and prepare abort race',()=>{
 const src=readFileSync(new URL('../dist/model-worker.js',import.meta.url),'utf8');
 assert.match(src,/model\.lost\.then\([\s\S]*?controller\?\.abort\(new DOMException\('WebGPU device lost','AbortError'\)\)/);
 assert.match(src,/if\(!model\)throw Error\('WebGPU device lost'\);/);
 assert.match(src,/device:model\?\.deviceInfo\?\.\(\)\?\?null/);
 assert.match(src,/memoryAfter:model\?\.memoryStats\?\.\(\)\?\?null/);
 assert.match(src,/pinnedFiles\.invalidate\(m\.file\.sha256\);pinnedFiles\.invalidate\(manifest\.runtime\.file\.sha256\);/);
 assert.match(src,/modelAsset=await storeAsset\(m\.file,id,match\(m\.file\),bytes=>preparingDownloadedBytes\+=bytes\);controller\.signal\.throwIfAborted\(\);/);
});

test('writeOpfsRange cancels stalled reader immediately on abort and rolls back range',async()=>{
 let cancelled=false,truncatedTo=null,flushed=0,closed=false,rejectRead;
 const reader={
  read(){return new Promise((_resolve,reject)=>{rejectRead=reject;});},
  async cancel(){cancelled=true;rejectRead?.(new DOMException('Cancelled','AbortError'));},
  releaseLock(){}
 };
 const access={
  getSize(){return 64;},
  write(){return 0;},
  truncate(size){truncatedTo=size;},
  flush(){flushed++;},
  close(){closed=true;}
 };
 const handle={async createSyncAccessHandle(){return access;}};
 const ac=new AbortController();
 const pending=writeOpfsRange(handle,64,128,reader,ac.signal,()=>{});
 await new Promise(resolve=>setTimeout(resolve,10));
 ac.abort(new DOMException('Stopped','AbortError'));
 await assert.rejects(pending,/Stopped|AbortError|Cancelled/);
 assert.equal(cancelled,true);
 assert.equal(truncatedTo,64);
 assert.ok(flushed>=1);
 assert.equal(closed,true);
});

test('pinned-text-assets fallback range download cancels stalled reader immediately on abort',async()=>{
 let cancelled=false,rejectRead;
 const pinBytes=20*1024*1024; // > 16MB resumableRangeBytes
 const rev='a'.repeat(40);
 const pin={path:'model.gguf',url:`https://example.invalid/${rev}/model.gguf`,bytes:pinBytes,sha256:'b'.repeat(64)};
 const manifest={id:'lfm3-test',revision:rev,runtime:{revision:'r1'},files:[pin]};
 const fileData=new Uint8Array(0);
 const fakeHandle={
  async getFile(){return new File([fileData],'model.gguf');},
  async createWritable(){
   return {
    async seek(){},
    async truncate(){},
    async write(){},
    async close(){},
    async abort(){}
   };
  }
 };
 const fakeDir={
  async getFileHandle(_name,opts){if(!opts?.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});return fakeHandle;},
  async removeEntry(){}
 };
 const store=createPinnedAssetStore(manifest,{
  directory:async()=>fakeDir,
  fetch:async(_url,init)=>{
   const rangeHeader=init?.headers?.Range??'bytes=0-16777215';
   const [,start,end]=rangeHeader.match(/bytes=(\d+)-(\d+)/);
   const expected=Number(end)-Number(start)+1;
   return {
    ok:true,
    status:206,
    headers:new Headers({
     'content-range':`bytes ${start}-${end}/${pinBytes}`,
     'content-length':String(expected)
    }),
    body:{
     getReader(){
      return {
       read(){return new Promise((_resolve,reject)=>{rejectRead=reject;});},
       async cancel(){cancelled=true;rejectRead?.(new DOMException('Cancelled','AbortError'));},
       releaseLock(){}
      };
     }
    }
   };
  }
 });
 const ac=new AbortController();
 const pending=store.prepare(true,ac.signal);
 await new Promise(resolve=>setTimeout(resolve,10));
 ac.abort(new DOMException('Stopped','AbortError'));
 await assert.rejects(pending,/Stopped|AbortError|Cancelled/);
 assert.equal(cancelled,true);
});
