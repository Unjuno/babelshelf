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
  prepareSearch:async(model,network,files)=>{calls.push(['search',model,network,files]);},
 };
}

function request(role,extra={}){
 return {role,allowNetwork:true,check(){},...extra};
}

test('configured roles share runtime-first model preparation ordering',async()=>{
 for(const role of ['speech','ocr','decision','vision','search']){
  const calls=[];
  const req=request(role,{searchModel:'search-model',ocrLanguage:'jpn'});
  await prepareRoleAssets(req,services(calls));
  const expected=role==='speech'?['speech',true]:role==='ocr'?['ocr',true,'jpn']:role==='decision'?['decision',true,undefined]:role==='vision'?['vision',true,undefined]:['search','search-model',true,undefined];
  assert.deepEqual(calls,[['runtime',role,true],expected]);
 }
});

test('local Vision file imports skip runtime preparation',async()=>{
 const calls=[],files=[];
 await prepareRoleAssets(request('vision',{files}),services(calls));
 assert.deepEqual(calls,[['vision',true,files]]);
});

test('manual and first-run setup use one role preparation dispatcher',async()=>{
 const source=await readFile(new URL('../src/Prototype.tsx',import.meta.url),'utf8');
 const manual=source.slice(source.indexOf('async function manageAssets'),source.indexOf('function stopAssets'));
 const initial=source.slice(source.indexOf('async function prepareInitial'),source.indexOf('async function inspectCustom'));
 assert.match(source,/function prepareConfiguredRole\([^]*?return prepareRoleAssets\(/);
 assert.match(source,/prepareSearch:\([^]*?searchAssetPreparation\.run\(/);
 assert.match(source,/searchAssetPreparation\.cancel\(\)/);
 assert.doesNotMatch(source,/setSearchController:runtimeAssets|onSearchProgress:runtimeAssets/);
 for(const role of ['search','decision','ocr','vision','speech'])assert.ok(manual.includes(`prepareConfiguredRole('${role}'`),`manual ${role} setup delegates to the shared dispatcher`);
 assert.match(initial,/else await prepareConfiguredRole\(role,/);
 for(const duplicatedCase of ["else if(role==='speech')","else if(role==='decision')","else if(role==='vision')","else if(role==='search')","else await ocr.prepare"]){
  assert.equal(initial.includes(duplicatedCase),false,`first-run setup must not duplicate ${duplicatedCase}`);
 }
});
