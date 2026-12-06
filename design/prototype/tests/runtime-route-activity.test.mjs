import assert from 'node:assert/strict';
import test from 'node:test';
import {createTurnActivityTracer} from '../src/harness-activity.ts';
import {summarizeTurnWork} from '../src/turn-work-summary.ts';

test('turn activity tracer preserves mixed executionBackend and gpuFallbackReason while redacting arbitrary strings',async()=>{
 let activities=[];
 const trace=createTurnActivityTracer({
  check:()=>{},
  readActivities:()=>activities,
  persistActivities:async next=>{activities=next;},
  onFailureRecorded:()=>{},
  diagnosticsEnabled:false,
  writeDiagnostic:()=>{},
 });
 await trace('knowledge.answer',{model:'lfm'},async()=>({
  inference:{measuredModelCalls:2,executionBackend:'mixed',gpuFallbackReason:'mixed'},
  leaked:{executionBackend:'private prompt',gpuFallbackReason:'secret reason'},
 }),result=>result);
 const finished=activities.find(entry=>entry.status==='succeeded');
 assert.equal(finished?.output?.inference?.executionBackend,'mixed');
 assert.equal(finished?.output?.inference?.gpuFallbackReason,'mixed');
 assert.deepEqual(finished?.output?.leaked?.executionBackend,{textBytes:14});
 assert.deepEqual(finished?.output?.leaked?.gpuFallbackReason,{textBytes:13});
 const summary=summarizeTurnWork(activities);
 assert.equal(summary?.executionBackend,'mixed');
 assert.equal(summary?.gpuFallbackReason,undefined);
});
