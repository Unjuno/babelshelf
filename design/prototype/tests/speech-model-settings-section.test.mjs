import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Speech settings own presentation while Prototype retains model and asset policy',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('SpeechModelSettingsSection.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 for(const label of ['Speech to text','Transcription model','Speech language','Prepare transcription model','More speech options','Add new speech model (Whisper ONNX)'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['browse','selectModel','selectLanguage','prepare','stop','addModel'])assert.match(screen,new RegExp(`actions\\.${action}\\b`),`missing action ${action}`);
 assert.match(screen,/data-model-role="speech"/);
 assert.doesNotMatch(screen,/manageAssets|setNotes\(|flushStorage|KnowledgeStore|indexedDB|navigator\.storage|speechAssets|customSpeechFile/);
 assert.match(prototype,/<SpeechModelSettingsSection\s+view=\{\{/);
 assert.match(prototype,/actions=\{\{browse:/);
 assert.match(prototype,/speechLanguageLabel\(modelPreferences\.transcriptionLanguage\)/);
 assert.doesNotMatch(prototype,/data-model-role="speech"/);
});
