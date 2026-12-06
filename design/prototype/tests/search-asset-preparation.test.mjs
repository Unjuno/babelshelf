import test from 'node:test';
import assert from 'node:assert/strict';
import {createSearchAssetPreparation} from '../src/search-asset-preparation.ts';

test('Search preparation reports progress and clears it after success',async()=>{
 const progress=[];
 const preparation=createSearchAssetPreparation(value=>progress.push(value));
 const result=await preparation.run(async(_signal,onProgress)=>{onProgress('Downloading index');return 'ready';});
 assert.equal(result,'ready');
 assert.deepEqual(progress,['','Downloading index','']);
 assert.equal(preparation.cancel(),false);
});

test('Search preparation clears progress after failure',async()=>{
 const progress=[];
 const preparation=createSearchAssetPreparation(value=>progress.push(value));
 await assert.rejects(preparation.run(async(_signal,onProgress)=>{onProgress('Checking files');throw Error('index failed');}),/index failed/);
 assert.deepEqual(progress,['','Checking files','']);
});

test('Stop aborts the owned signal and prevents a late success',async()=>{
 const progress=[];
 const preparation=createSearchAssetPreparation(value=>progress.push(value));
 let signal;
 const pending=preparation.run(async(currentSignal,onProgress)=>{
  signal=currentSignal;
  onProgress('Building index');
  await new Promise(resolve=>setTimeout(resolve,0));
  return 'late result';
 });
 await Promise.resolve();
 assert.equal(preparation.cancel(),true);
 assert.equal(signal.aborted,true);
 await assert.rejects(pending,/Stopped/);
 assert.deepEqual(progress,['','Building index','']);
});

test('a cancelled but unsettled preparation cannot overlap or overwrite progress',async()=>{
 const progress=[];
 const preparation=createSearchAssetPreparation(value=>progress.push(value));
 let finish;
 const pending=preparation.run(async(_signal,onProgress)=>{
  onProgress('Building index');
  await new Promise(resolve=>{finish=resolve;});
  onProgress('Late progress');
 });
 await Promise.resolve();
 preparation.cancel();
 await assert.rejects(preparation.run(async()=>{}),/already running/);
 finish();
 await assert.rejects(pending,/Stopped/);
 assert.deepEqual(progress,['','Building index','']);
});
