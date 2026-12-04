import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Text model settings own their presentation while Prototype retains model and asset policy',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('TextModelSettingsSection.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function TextModelSettingsSection/);
 for(const label of ['Text model','Browse text models','Verify text model','Prepare runtime','More text options','Add custom model','Install or repair selected model','Check device','Test generation'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['browse','select','changeContext','setEightKContext','discardIncomplete','retryCheck','checkRuntime','verify','unload','setup','load','prepare','stopAssets','prepareRuntime','addModel','installFiles','checkDevice','testGeneration','stopTest'])assert.match(screen,new RegExp(`actions\\.${action}\\b`),`missing action ${action}`);
 assert.doesNotMatch(screen,/manageAssets|updatePreference|setNotes\(|flushStorage|KnowledgeStore|indexedDB|navigator\.storage/);
 assert.match(prototype,/<TextModelSettingsSection view=\{\{/);
 assert.match(prototype,/actions=\{\{browse:/);
 assert.match(prototype,/fileGuidance:selectedTextFileGuidance\(model,modelPreferences\.customModels\)/);
 assert.doesNotMatch(prototype,/<section className="model-settings" data-model-role="text"/);
});
