import test from 'node:test';
import assert from 'node:assert/strict';
import {saveReviewedMedia} from '../src/reviewed-media-save.ts';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};

test('reviewed media save serializes, flushes before commit, and releases after refresh',async()=>{
 const events=[],commit=deferred();let locked=false,writes=0;
 const options={
  acquire(){events.push('acquire');if(locked)return false;locked=true;return true;},
  release(){events.push('release');locked=false;},
  async flush(){events.push('flush');},
  async commit(){events.push('commit');writes++;return commit.promise;},
  afterCommit(note){events.push('after:'+note.id);},
  async refresh(){events.push('refresh');}
 };
 const first=saveReviewedMedia(options),second=saveReviewedMedia(options);
 assert.equal(await second,undefined);assert.equal(writes,1);
 commit.resolve({id:'saved1'});
 assert.deepEqual(await first,{note:{id:'saved1'}});
 assert.deepEqual(events,['acquire','flush','acquire','commit','after:saved1','refresh','release']);
 assert.equal(locked,false);
});

test('refresh failure keeps the committed note and releases the operation lock',async()=>{
 let locked=false,afterCommit=0;
 const result=await saveReviewedMedia({
  acquire(){locked=true;return true;},release(){locked=false;},
  async flush(){},async commit(){return {id:'saved2'};},
  afterCommit(){afterCommit++;},async refresh(){throw Error('Refresh failed');}
 });
 assert.deepEqual(result,{note:{id:'saved2'},refreshError:'Refresh failed'});
 assert.equal(afterCommit,1);assert.equal(locked,false);
});

test('flush or commit failure does not report success and always unlocks',async t=>{
 for(const failure of ['flush','commit'])await t.test(failure,async()=>{
  let locked=false,commits=0,afterCommit=0;
  const run=()=>saveReviewedMedia({acquire(){locked=true;return true;},release(){locked=false;},async flush(){if(failure==='flush')throw Error('Flush failed');},async commit(){commits++;throw Error('Commit failed');},afterCommit(){afterCommit++;},async refresh(){}});
  await assert.rejects(run(),failure==='flush'?/Flush failed/:/Commit failed/);
  assert.equal(locked,false);assert.equal(commits,failure==='flush'?0:1);assert.equal(afterCommit,0);
 });
});

test('a rejected lock performs no save work',async()=>{
 let calls=0;
 const result=await saveReviewedMedia({acquire(){return false;},release(){calls++;},async flush(){calls++;},async commit(){calls++;return null;},afterCommit(){calls++;},async refresh(){calls++;}});
 assert.equal(result,undefined);assert.equal(calls,0);
});
