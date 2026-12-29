import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const require=createRequire(import.meta.url),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {rolldown}=await import('rolldown');
const bundle=await rolldown({input:fileURLToPath(new URL('../src/ScheduleRunDetails.tsx',import.meta.url)),external:['react','react/jsx-runtime'],transform:{jsx:{runtime:'automatic'}}});
const js=(await bundle.generate({format:'cjs'})).output[0].code;await bundle.close();
const exports={};vm.runInNewContext(js,{exports,require,structuredClone,TextEncoder:globalThis.TextEncoder,TextDecoder:globalThis.TextDecoder});
const {ScheduleRunDetails}=exports;

function body(run){return '# Execution\n\n```json\n'+JSON.stringify(run,null,2)+'\n```\n';}

test('schedule measurements carry rounded milliseconds into the next second and minute',()=>{
 const run={status:'succeeded',answer:'Done',attempt:1,startedAt:'2026-12-28T00:00:00Z'};
 for(const [value,expected] of [[999.4,'999ms'],[999.6,'1.000s'],[1999.6,'2.000s'],[59999.6,'1m 0s'],[119999.6,'2m 0s']]){
  const inference={measuredModelCalls:1,runtimePrefillMs:value,runtimeDecodeMs:value};
  const report=renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:body({...run,inference})})).split('<summary>Technical record</summary>')[0];
  assert.ok(report.includes('Input processing '+expected),String(value));
  assert.ok(report.includes('Text generation '+expected),String(value));
 }
});

test('completed runs report observed GPU layers and distinguish reuse requests from hits',()=>{
 const run={status:'succeeded',answer:'Paris',attempt:1,startedAt:'2026-12-28T00:00:00Z'};
 const render=inference=>renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:body({...run,inference})}));
 assert.doesNotMatch(render(undefined),/Model measurements|Prompt reuse/);
 const markup=render({measuredModelCalls:1,executionBackend:'webgpu',runtimeObservedGpuLayers:25,runtimeObservedGpuTotalLayers:25,runtimeCachedTokens:0,runtimePromptCacheMode:'requested'});
 assert.match(markup,/WebGPU · 25\/25 GPU layers/);
 assert.match(markup,/0 reused tokens/);
 assert.match(markup,/Prompt reuse · Reuse requested/);
 assert.doesNotMatch(markup,/CPU\/WASM used/);
 const mixed=render({measuredModelCalls:2,executionBackend:'mixed',runtimeObservedGpuLayers:25,runtimeObservedGpuTotalLayers:25,gpuFallbackReason:'webgpu-unavailable'});
 assert.match(mixed,/Mixed · multiple routes/);
 assert.match(mixed,/WebGPU unavailable · CPU\/WASM used for part of this run/);
 assert.doesNotMatch(mixed,/25\/25 GPU layers/);
 assert.match(render({measuredModelCalls:3,executionBackend:'mixed',gpuFallbackReason:'mixed'}),/Multiple fallback causes · CPU\/WASM used for part of this run/);
 // The technical record preserves the original JSON. Only known labels belong in the summary.
 const invalid=render({measuredModelCalls:2,executionBackend:'mixed',gpuFallbackReason:'private error'});
 const summary=invalid.match(/<p aria-label="Model measurements">([^<]+)<\/p>/)?.[1];
 assert.match(summary,/Mixed · multiple routes/);
 assert.doesNotMatch(summary,/GPU fallback|private error/);
});

test('schedule run detail shows a rejected candidate, failure reason and model timing without opening JSON',()=>{
 const markup=renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:body({
  taskId:'task',taskRevision:2,definition:'fixture',dueAt:'2026-11-20T00:00:00.000Z',attempt:1,owner:'owner',leaseUntil:'2026-11-20T00:01:00.000Z',status:'failed',startedAt:'2026-11-20T00:00:00.000Z',finishedAt:'2026-11-20T00:03:08.000Z',prompt:'say hello briefly',error:'Could not verify a schedule answer · edit the prompt and retry',
  diagnostic:{stage:'answer-validation',reason:'verbatim-source-recovery',candidate:'say hello briefly',model:{id:'lfm3-1.7b-qad-q4-0',runtime:'CPU/WASM'},inference:{measuredModelCalls:2,promptTokens:1024,outputTokens:35,runtimePrefillMs:120000,runtimeDecodeMs:24000,runtimeEvaluatedTokens:735,runtimeCachedTokens:289,runtimePromptCacheMode:'mixed',executionBackend:'cpu-wasm',gpuFallbackReason:'webgpu-no-layers-offloaded'}},
 })}));
 assert.match(markup,/<strong>Failed<\/strong> · Attempt 1 · 3m 8s/);
 assert.match(markup,/Could not verify a schedule answer/);
 assert.match(markup,/The model repeated source text instead of producing a verifiable answer/);
 assert.match(markup,/say hello briefly/);
 assert.match(markup,/lfm3-1\.7b-qad-q4-0 · CPU\/WASM/);
 assert.match(markup,/2 model calls · 1,024 input tokens · 35 output tokens · 735 new input tokens · 289 reused tokens/);
 assert.match(markup,/Prompt reuse · Varied across calls/);
 assert.match(markup,/GPU ran no model layers · CPU\/WASM used/);
 assert.match(markup,/Input processing 2m 0s/);
 assert.match(markup,/Text generation 24\.000s/);
 assert.match(markup,/<details class="schedule-run-technical-details"><summary>Technical record<\/summary>/);
});

test('schedule run detail keeps earlier retry diagnostics available',()=>{
 const markup=renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:body({
  taskId:'task',taskRevision:1,definition:'fixture',dueAt:'2026-11-20T00:00:00.000Z',attempt:2,owner:'owner',leaseUntil:'2026-11-20T00:01:00.000Z',status:'failed',startedAt:'2026-11-20T00:00:00.000Z',finishedAt:'2026-11-20T00:00:04.000Z',prompt:'say hello briefly',error:'Runtime stopped',
  attemptHistory:[{attempt:1,status:'failed',startedAt:'2026-11-19T00:00:00.000Z',error:'Could not verify a schedule answer',diagnostic:{stage:'answer-validation',reason:'prompt-echo',candidate:'say hello briefly'}}],
 })}));
 assert.match(markup,/Previous attempt 1 · failed/);
 assert.match(markup,/The model repeated the schedule prompt/);
 assert.match(markup,/say hello briefly/);
});

test('malformed schedule execution records remain readable as their original text',()=>{
 const bodyText='# Execution\n\nrecord unavailable';
 const markup=renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:bodyText}));
 assert.match(markup,/record unavailable/);
 assert.doesNotMatch(markup,/Schedule run details/);
});

test('structured rejected drafts stay separate from verified answers on current and previous attempts',()=>{
 const diagnostic={stage:'answer-validation',reason:'The selected sources disagree',candidate:JSON.stringify({answer:'S1: <b>QUOKKA</b>. S2: BLUEBERRY.',sources:['S1','S2']})};
 const run={status:'failed',attempt:2,startedAt:'2026-12-29T00:01:00Z',diagnostic,attemptHistory:[{attempt:1,status:'failed',startedAt:'2026-12-29T00:00:00Z',diagnostic:{...diagnostic,candidate:'{"answer":"truncated'}}]};
 const markup=renderToStaticMarkup(React.createElement(ScheduleRunDetails,{body:body(run)}));
 const [report,record]=markup.split('<summary>Technical record</summary>');
 assert.equal(report.match(/<details><summary>Rejected draft<\/summary>/g)?.length,2);
 assert.match(report,/Unverified model text/);
 assert.match(report,/S1: &lt;b&gt;QUOKKA&lt;\/b&gt;. S2: BLUEBERRY/);
 assert.match(report,/No readable answer/);
 assert.doesNotMatch(report,/truncated|&quot;sources&quot;|<strong>Answer<\/strong>|<b>/);
 assert.match(record,/truncated/);
});
