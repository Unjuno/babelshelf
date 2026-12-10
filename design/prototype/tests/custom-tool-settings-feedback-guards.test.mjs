import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateCustomToolInputSchema} from '../src/custom-tool-validation.ts';
import {proposeSettingsPatch,settingsPatchResult} from '../src/settings-corrections.ts';
import {formatPreference,PREFERENCE_SCHEMA_VERSION} from '../src/preference-records.ts';
import {createModelPreferenceDefaults} from '../src/model-preference-contract.ts';
import {semanticEmbeddingManifests} from '../src/semantic-embedding-manifest.ts';
import {createNote} from '../../../dist/core.js';
import feedbackWorker from '../../../feedback-api/src/index.mjs';

test('validateCustomToolInputSchema rejects minLength > 2000 even when maxLength is omitted',()=>{
 assert.throws(()=>validateCustomToolInputSchema({
  type:'object',required:['q'],additionalProperties:false,
  properties:{q:{type:'string',minLength:2001}}
 }),/Invalid tool input field bounds/);
 assert.doesNotThrow(()=>validateCustomToolInputSchema({
  type:'object',required:['q'],additionalProperties:false,
  properties:{q:{type:'string',minLength:2000}}
 }));
});

test('custom-tool-worker wraps compiled tool.js code with surrounding newlines for trailing // comments',async()=>{
 const source=await readFile(new URL('../src/custom-tool-worker.ts',import.meta.url),'utf8');
 assert.match(source,/Fn\('"use strict"; return \(\\\\n'\+code\+'\\\\n\);'\)/);
});

test('feedback-api returns 400 for bodyless POST and 415 for non-exact application/json media types',async()=>{
 const env={ALLOWED_ORIGINS:'https://babelshelf.com',DB:{prepare(){throw Error('DB should not be called');}}};
 const bodyless=new Request('https://feedback.invalid/v1/feedback',{
  method:'POST',
  headers:{origin:'https://babelshelf.com','content-type':'application/json'}
 });
 const res400=await feedbackWorker.fetch(bodyless,env);
 assert.equal(res400.status,400);
 assert.deepEqual(await res400.json(),{error:'invalid-feedback'});

 const patchJson=new Request('https://feedback.invalid/v1/feedback',{
  method:'POST',
  headers:{origin:'https://babelshelf.com','content-type':'application/json-patch+json'},
  body:JSON.stringify({category:'bug',message:'hello',build:'abc'})
 });
 const res415=await feedbackWorker.fetch(patchJson,env);
 assert.equal(res415.status,415);
 assert.deepEqual(await res415.json(),{error:'json-required'});
});

test('proposeSettingsPatch exposes searchModel choices and documents searchModel for customSets',async()=>{
 const models=createModelPreferenceDefaults(PREFERENCE_SCHEMA_VERSION);
 const searchId=semanticEmbeddingManifests[0].id;
 models.searchLibrary=[searchId];
 const body=formatPreference('models',models);
 const note={...createNote({path:'Settings/models.md',title:'models',body}),id:'settings-models',ui:{managed:true}};
 let capturedMessages=[];
 const engine={
  manifest:{contextTokens:4096,maxOutputTokens:1024,runtime:{revision:'r1'},models:[{id:'m1',revision:'v1'}]},
  async count(messages){capturedMessages=messages;return {prompt_tokens:200};},
  async generate(){
   return {text:JSON.stringify({action:'patch',changes:{customSets:[{id:'user-study',label:'Study',detail:'Local study set',models:{textModel:models.textModel,decisionModel:'',transcriptionModel:'',ocrModel:'',visionModel:'',searchModel:searchId}}]}})};
  }
 };
 const raw=await proposeSettingsPatch(engine,'Create a Study model set with search',note,()=>{});
 assert.match(capturedMessages[0].content,/searchModel/);
 const payload=JSON.parse(capturedMessages[1].content);
 assert.ok(payload.choices.searchModel.some(choice=>choice.id===searchId));
 const patched=settingsPatchResult(note,raw);
 assert.equal(patched.operation.name,'settings.patch');
 assert.deepEqual(patched.operation.arguments.fields,['customSets']);
});
