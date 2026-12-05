import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Vision settings own presentation while model capability and asset policy remain outside the view',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('VisionModelSettingsSection.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 for(const label of ['Image understanding','Vision model','Browse vision models','More image options','Add local LFM2-VL ONNX model','Choose files for selected Vision model','LFM2-VL ONNX · WebGPU · Q4F16 · local files only · execution must be tested on this device'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['browse','selectModel','prepare','stop','addLocalModel','chooseFiles'])assert.match(screen,new RegExp(`actions\\.${action}\\b`),`missing action ${action}`);
 assert.match(screen,/data-model-role="vision"/);
 assert.match(screen,/aria-label=\{preparationButtonLabel\}/);
 assert.doesNotMatch(screen,/manageAssets|setNotes\(|flushStorage|KnowledgeStore|indexedDB|navigator\.storage|visionAssets|visionNeedsRuntime|selectedCustomVision/);
 assert.match(prototype,/<VisionModelSettingsSection\s+view=\{\{/);
 assert.match(prototype,/actions=\{\{browse:/);
 assert.match(prototype,/visionModels\.find\(m=>m\.value===visionModel\)/);
 assert.match(prototype,/preparationButtonLabel:selectedCustomVision&&!vision\.ready\?'Choose selected Vision model files':'Prepare vision model'/);
 assert.doesNotMatch(prototype,/data-model-role="vision"/);
});
