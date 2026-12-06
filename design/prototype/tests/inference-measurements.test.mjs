import test from 'node:test';
import assert from 'node:assert/strict';
import {observeInference} from '../src/inference-measurements.ts';

test('failed generation retains the exact input count and elapsed attempt without inventing runtime usage',async()=>{
 const usage={measuredModelCalls:0},snapshots=[];
 const runtime={
  async count(){return {prompt_tokens:337};},
  async generate(){throw Error('Generation stalled');},
 };
 const observed=observeInference(runtime,usage,value=>snapshots.push(value));
 assert.equal((await observed.count([])).prompt_tokens,337);
 await assert.rejects(observed.generate([]),/Generation stalled/);
 assert.equal(usage.measuredModelCalls,1);
 assert.equal(usage.lastCountedPromptTokens,337);
 assert.equal(usage.promptTokens,undefined);
 assert.equal(usage.outputTokens,undefined);
 assert.ok(usage.generationWallMs>=0);
 assert.equal(snapshots.at(-1).lastCountedPromptTokens,337);
 assert.equal('text' in snapshots.at(-1),false);
});

test('a failed token count explicitly invalidates an earlier input count',async()=>{
 const usage={measuredModelCalls:0},runtime={
  async count(messages){if(messages.length)return {prompt_tokens:50};throw Error('count failed');},
  async generate(){throw Error('unused');},
 };
 const observed=observeInference(runtime,usage);
 assert.equal((await observed.count([{}])).prompt_tokens,50);
 await assert.rejects(observed.count([]),/count failed/);
 assert.equal(usage.lastCountedPromptTokens,null);
});
