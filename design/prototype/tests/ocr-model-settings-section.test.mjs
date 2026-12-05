import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Image-text settings own presentation while Prototype retains model and asset policy',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('OcrModelSettingsSection.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 for(const label of ['Image text','Image text model','Image text language','Prepare image text model','Tesseract adapter only · custom OCR models unavailable'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['browse','selectModel','selectLanguage','prepare','stop'])assert.match(screen,new RegExp(`actions\\.${action}\\b`),`missing action ${action}`);
 assert.match(screen,/data-model-role="ocr"/);
 assert.doesNotMatch(screen,/manageAssets|setNotes\(|flushStorage|KnowledgeStore|indexedDB|navigator\.storage|ocrAssets|ocrReading/);
 assert.match(prototype,/<OcrModelSettingsSection\s+view=\{\{/);
 assert.match(prototype,/actions=\{\{browse:/);
 assert.match(prototype,/settings\.models\.ocr\.find\(m=>m\.value===ocrModel\)/);
 assert.doesNotMatch(prototype,/data-model-role="ocr"/);
});
