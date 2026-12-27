import test from 'node:test';
import assert from 'node:assert/strict';
import {checkTextDevice,describeTextDeviceCheck} from '../src/text-device-check.ts';
import {textExecutionRoute} from '../src/text-execution-route.ts';

const storage=(quota,usage=0)=>({estimate:async()=>({quota,usage}),persisted:async()=>false});

test('a large WebGPU model reports only observed adapter and quota evidence',async()=>{
 let options;
 const check=await checkTextDevice('9B',[],{filesPresent:false},{storage:storage(500_000_000),gpu:{requestAdapter:async value=>{options=value;return{};}}});
 assert.deepEqual(options,{powerPreference:'high-performance'});
 assert.equal(check.backend,'webgpu');assert.equal(check.webgpu,'available');assert.equal(check.storage,'below-file-size');assert.ok(check.modelBytes>check.availableBytes);
 assert.match(describeTextDeviceCheck(check),/Browser storage estimate is below model file size.*GPU found · model fit not checked.*Model load not tested/);
 const missing=await checkTextDevice('9B',[],{filesPresent:false},{storage:storage(3_000_000_000),gpu:{requestAdapter:async()=>null}});
 assert.equal(missing.webgpu,'unavailable');assert.equal(missing.storage,'estimate-covers-file');
 assert.match(describeTextDeviceCheck(missing),/Browser storage estimate covers model file · actual write limit may be lower/);
});

test('device preflight retries the browser default adapter when the performance hint returns none',async()=>{
 const requests=[];
 const check=await checkTextDevice('4B',[],{filesPresent:true},{storage:storage(1_000),gpu:{requestAdapter:async options=>{requests.push(options);return requests.length===1?null:{kind:'default adapter'};}}});
 assert.deepEqual(requests,[{powerPreference:'high-performance'},{}]);
 assert.equal(check.webgpu,'available');
});

test('device preflight uses the browser default adapter when the performance hint rejects',async()=>{
 const requests=[];
 const check=await checkTextDevice('4B',[],{filesPresent:true},{storage:storage(1_000),gpu:{requestAdapter:async options=>{requests.push(options);if(requests.length===1)throw Error('Unsupported power preference');return {kind:'default adapter'};}}});
 assert.deepEqual(requests,[{powerPreference:'high-performance'},{}]);
 assert.equal(check.webgpu,'available');
});

test('the LFM3 preflight discloses its CPU/WASM fallback without applying it to other WebGPU routes',async()=>{
 const gpuUnavailable={requestAdapter:async()=>null};
 const lfm3=await checkTextDevice('lfm3-1.7b-qad-q4-0',[],{filesPresent:false},{storage:storage(4_000_000_000),gpu:gpuUnavailable});
 assert.equal(lfm3.backend,'webgpu');assert.equal(lfm3.fallbackBackend,'cpu-wasm');assert.equal(lfm3.webgpu,'unavailable');
 assert.match(describeTextDeviceCheck(lfm3),/GPU unavailable · CPU fallback may be tried/);
 const other=await checkTextDevice('4B',[],{filesPresent:false},{storage:storage(4_000_000_000),gpu:gpuUnavailable});
 assert.equal(other.backend,'webgpu');assert.equal(other.fallbackBackend,undefined);
 assert.doesNotMatch(describeTextDeviceCheck(other),/CPU\/WASM fallback/);
});

test('mobile LFM3 preflight does not advertise a CPU fallback that execution policy forbids',async()=>{
 const gpuUnavailable={requestAdapter:async()=>null};
 for(const userAgent of ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Mobile Safari/605.1','Mozilla/5.0 (Linux; Android 15) Mobile Safari/605.1']){
  const check=await checkTextDevice('lfm3-1.7b-qad-q4-0',[],{filesPresent:false},{storage:storage(4_000_000_000),gpu:gpuUnavailable,device:{userAgent}});
  assert.equal(check.backend,'webgpu');assert.equal(check.fallbackBackend,undefined);assert.equal(check.webgpu,'unavailable');
  assert.doesNotMatch(describeTextDeviceCheck(check),/CPU fallback may be tried/);
 }
 const ipad=await checkTextDevice('lfm3-1.7b-qad-q4-0',[],{filesPresent:false},{storage:storage(4_000_000_000),gpu:gpuUnavailable,device:{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1',maxTouchPoints:5}});
 assert.equal(ipad.fallbackBackend,undefined);
});

test('CPU/WASM models do not probe WebGPU and existing files do not need a second free copy',async()=>{
 let probed=false;
 const check=await checkTextDevice('lfm25-230m-qad-q4-0',[],{filesPresent:true},{storage:storage(100,90),gpu:{requestAdapter:async()=>{probed=true;return null;}}});
 assert.equal(check.backend,'cpu-wasm');assert.equal(check.webgpu,'not-needed');assert.equal(check.storage,'already-present');assert.equal(probed,false);
 const onnx=await checkTextDevice('smollm2-360m-instruct',[],{filesPresent:false},{storage:storage(10_000_000_000),gpu:{requestAdapter:async()=>{probed=true;return null;}}});
 assert.equal(onnx.backend,'cpu-wasm');assert.equal(onnx.webgpu,'not-needed');assert.equal(probed,false);
});

test('device diagnostics and model hints share adapter-derived routes instead of model-name rules',async()=>{
 const base=await checkTextDevice('4B',[],{filesPresent:true},{storage:storage(1_000),gpu:{requestAdapter:async()=>({})}});
 assert.equal(base.backend,'webgpu');
 const record=(id,engine)=>({id,label:id,role:'text',engine,revision:'sha256:'+'a'.repeat(64),file:{bytes:24,sha256:'a'.repeat(64)},contextTokens:2048,inspection:{}});
 const qwen3=record('local-qwen3','wllama-qwen3'),qwen35=record('local-qwen35','webml-qwen35');
 assert.deepEqual(textExecutionRoute(qwen3.id,[qwen3]),{engine:'wllama-qwen3',backend:'cpu-wasm'});
 assert.deepEqual(textExecutionRoute(qwen35.id,[qwen35]),{engine:'webml-qwen35',backend:'webgpu'});
 assert.equal(textExecutionRoute('lfm3-1.7b-qad-q4-0').fallbackBackend,'cpu-wasm');
 const custom=await checkTextDevice(qwen3.id,[qwen3],{filesPresent:true},{storage:storage(100)});
 assert.equal(custom.backend,'cpu-wasm');assert.equal(custom.webgpu,'not-needed');
 assert.equal(textExecutionRoute('unknown-model'),null);
 await assert.rejects(checkTextDevice('unknown-model',[],{filesPresent:true},{storage:storage(100)}),/route unavailable/);
});

test('unavailable estimates stay unknown and no unsupported model is certified',async()=>{
 const check=await checkTextDevice('4B',[],{filesPresent:false},{storage:{},gpu:{requestAdapter:async()=>{throw Error('GPU unavailable');}}});
 assert.equal(check.storage,'unknown');assert.equal(check.webgpu,'unknown');
 await assert.rejects(checkTextDevice('unknown',[],{filesPresent:false},{storage:{}}),/route unavailable/);
});

test('a partial Q4 check counts committed ranges and reports the actual balance, not a full second file',async()=>{
 const id='lfm3-1.7b-qad-q4-0',gpu={requestAdapter:async()=>null};
 const {getLfm3TextManifest}=await import('../src/lfm3-text-manifest.ts');
 const total=getLfm3TextManifest(id).file.bytes,retained=48*16*1024*1024,remaining=total-retained;
 const partial={filesPresent:false,incompleteAssets:1,expectedBytes:total,partialBytes:retained+173};
 const check=(asset,bytes)=>checkTextDevice(id,[],asset,{storage:storage(retained+bytes,retained),gpu});
 const result=await check(partial,remaining);
 assert.equal(result.storage,'estimate-covers-file');
 assert.equal(result.modelBytes,total);
 assert.equal(result.remainingBytes,remaining);
 assert.match(describeTextDeviceCheck(result),/estimate covers.*244.3 MB.*actual write limit may be lower/);
 assert.equal((await check(partial,remaining-1)).storage,'below-file-size');
 for(const invalid of [{statusError:true},{expectedBytes:total-1},{incompleteAssets:2},{partialBytes:1023}]){
  const checkResult=await check({...partial,...invalid},remaining);
  assert.equal(checkResult.storage,'below-file-size');assert.equal(checkResult.remainingBytes,total);
 }
});
