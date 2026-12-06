import test from 'node:test';
import assert from 'node:assert/strict';
import {createSemanticSearchRuntimeSessions} from '../src/semantic-search-session.ts';

test('one model runtime is shared and closed once when the selected model changes',async()=>{
 const created=[],closed=[];
 const sessions=createSemanticSearchRuntimeSessions(async model=>{created.push(model);return {model,close:async()=>closed.push(model)};});
 const [first,second]=await Promise.all([sessions.get('search-a'),sessions.get('search-a')]);
 assert.equal(first,second);assert.deepEqual(created,['search-a']);
 const next=await sessions.get('search-b');
 assert.equal(next.model,'search-b');assert.deepEqual(created,['search-a','search-b']);assert.deepEqual(closed,['search-a']);
 await sessions.close();await sessions.close();assert.deepEqual(closed,['search-a','search-b']);
});

test('superseded model switches do not create an unused worker',async()=>{
 const created=[],closed=[];
 const sessions=createSemanticSearchRuntimeSessions(async model=>{created.push(model);return {model,close:async()=>closed.push(model)};});
 const first=await sessions.get('search-a');
 const stale=sessions.get('search-b'),latest=sessions.get('search-c');
 const [staleResult,latestResult]=await Promise.all([stale,latest]);
 assert.equal(staleResult,latestResult);assert.equal(latestResult.model,'search-c');
 assert.deepEqual(created,['search-a','search-c']);assert.deepEqual(closed,['search-a']);assert.notEqual(first,latestResult);
 await sessions.close();assert.deepEqual(closed,['search-a','search-c']);
});

test('a failed runtime creation can retry in the same model session',async()=>{
 let attempts=0;
 const sessions=createSemanticSearchRuntimeSessions(async model=>{if(++attempts===1)throw Error('worker unavailable');return {model,close:async()=>{}};});
 await assert.rejects(sessions.get('search-a'),/worker unavailable/);
 assert.equal((await sessions.get('search-a')).model,'search-a');assert.equal(attempts,2);
 await sessions.close();
});

test('a failed close is reported once and does not poison future model use',async()=>{
 const sessions=createSemanticSearchRuntimeSessions(async model=>({model,close:async()=>{if(model==='search-a')throw Error('close failed');}}));
 await sessions.get('search-a');await assert.rejects(sessions.get('search-b'),/close failed/);
 assert.equal((await sessions.get('search-b')).model,'search-b');
 await sessions.close();
});
