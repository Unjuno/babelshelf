import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prepareRoleAssets} from '../src/preparation-role-assets.ts';

function services(calls){
 return {
  ensureRuntime:async(role,network)=>calls.push(['runtime',role,network]),
  prepareSpeech:async network=>calls.push(['speech',network]),
  prepareOcr:async(network,language)=>calls.push(['ocr',network,language]),
  prepareDecision:async(network,files)=>calls.push(['decision',network,files]),
  prepareVision:async(network,files)=>calls.push(['vision',network,files]),
  prepareSearch:async(model,network,files,signal,onProgress)=>{calls.push(['search',model,network,files,signal]);onProgress('Downloading index');},
 };
}

function request(role,extra={}){
 return {role,allowNetwork:true,check(){},setSearchController(){},onSearchProgress(){},...extra};
}

test('configured roles share runtime-first model preparation ordering',async()=>{
 for(const role of ['speech','ocr','decision','vision','search']){
  const calls=[];
  const req=request(role,{searchModel:'search-model',ocrLanguage:'jpn'});
  await prepareRoleAssets(req,services(calls));
  assert.deepEqual(calls.slice(0,2),[['runtime',role,true],[role==='search'?'search':role, ...(role==='speech'?[true]:role==='ocr'?[true,'jpn']:role==='decision'||role==='vision'?[true,undefined]:['search-model',true,undefined,calls[1][4]])]]);
 }
});

test('local Vision file imports skip runtime preparation',async()=>{
 const calls=[],files=[];
 await prepareRoleAssets(request('vision',{files}),services(calls));
 assert.deepEqual(calls,[['vision',true,files]]);
});

test('Search preparation exposes and clears its abort controller and progress',async()=>{
 const calls=[],controllers=[],progress=[];
 const req=request('search',{searchModel:'search-model',setSearchController:value=>controllers.push(value),onSearchProgress:value=>progress.push(value)});
 await prepareRoleAssets(req,services(calls));
 assert.equal(controllers.length,2);
 assert.ok(controllers[0] instanceof AbortController);
 assert.equal(controllers[1],null);
 assert.deepEqual(progress,['Downloading index','']);
 assert.equal(calls[1][0],'search');
});

test('Search preparation clears its abort controller after failure',async()=>{
 const controllers=[],progress=[];
 const adapters={...services([]),prepareSearch:async()=>{throw Error('index failed');}};
 const req=request('search',{searchModel:'search-model',setSearchController:value=>controllers.push(value),onSearchProgress:value=>progress.push(value)});
 await assert.rejects(prepareRoleAssets(req,adapters),/index failed/);
 assert.equal(controllers.length,2);
 assert.equal(controllers[1],null);
 assert.deepEqual(progress,['']);
});

test('Search Stop aborts the owned preparation signal and prevents a late success',async()=>{
 let activeController;
 const controllers=[];
 const adapters={...services([]),prepareSearch:async(_model,_network,_files,signal)=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>reject(Error('Stopped')),{once:true});
 })};
 const req=request('search',{searchModel:'search-model',setSearchController:value=>{activeController=value;controllers.push(value);}});
 const pending=prepareRoleAssets(req,adapters);
 await Promise.resolve();
 assert.ok(activeController instanceof AbortController);
 activeController.abort();
 await assert.rejects(pending,/Stopped/);
 assert.equal(controllers.at(-1),null);
});

test('manual and first-run setup use one role preparation dispatcher',async()=>{
 const source=await readFile(new URL('../src/Prototype.tsx',import.meta.url),'utf8');
 const manual=source.slice(source.indexOf('async function manageAssets'),source.indexOf('function stopAssets'));
 const initial=source.slice(source.indexOf('async function prepareInitial'),source.indexOf('async function inspectCustom'));
 assert.match(source,/function prepareConfiguredRole\([^]*?return prepareRoleAssets\(/);
 for(const role of ['search','decision','ocr','vision','speech'])assert.ok(manual.includes(`prepareConfiguredRole('${role}'`),`manual ${role} setup delegates to the shared dispatcher`);
 assert.match(initial,/else await prepareConfiguredRole\(role,/);
 for(const duplicatedCase of ["else if(role==='speech')","else if(role==='decision')","else if(role==='vision')","else if(role==='search')","else await ocr.prepare"]){
  assert.equal(initial.includes(duplicatedCase),false,`first-run setup must not duplicate ${duplicatedCase}`);
 }
});
