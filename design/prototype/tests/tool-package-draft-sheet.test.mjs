import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('tool package draft sheet owns form presentation while Prototype retains authoring policy',async()=>{
 const [sheet,prototype,contract]=await Promise.all([
  readFile(new URL('ToolPackageDraftSheet.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
  readFile(new URL('custom-tool-types.ts',source),'utf8'),
 ]);
 assert.match(sheet,/export function ToolPackageDraftSheet/);
 for(const label of ['Tool idea','Tool ID','Tool title','Tool instructions','Tool input schema','Tool code','Local access','Draft with selected model','Save files'])assert.ok(sheet.includes(label),`missing ${label}`);
 assert.match(sheet,/type ToolPackageDraftView/);
 assert.match(sheet,/CUSTOM_TOOL_CAPABILITIES\.map/);
 assert.doesNotMatch(sheet,/KnowledgeStore|indexedDB|createCustomToolPackageFiles|inspectCustomToolPackage|draftCustomToolPackage|setSheet\(/);
 assert.match(contract,/export const CUSTOM_TOOL_CAPABILITIES/);
 assert.match(prototype,/sheet==='tool-package'\?toolImportReview\?<ToolImportReview/);
 assert.match(prototype,/<ToolPackageDraftSheet/);
 assert.match(prototype,/onChange=\{updateToolPackageDraft\}/);
 assert.match(prototype,/onCapabilityToggle=\{toggleToolPackageCapability\}/);
 assert.match(prototype,/setToolPackageCapabilities\(current=>enabled\?/);
 assert.match(prototype,/async function draftToolPackage\(/);
 assert.match(prototype,/async function saveToolPackage\(/);
 assert.match(prototype,/createCustomToolPackageFiles\(/);
 assert.match(prototype,/canDraft:!!model&&bonsai\.loaded===model/);
 assert.doesNotMatch(prototype,/sheet==='tool-package'\?toolImportReview\?<ToolImportReview[^]*?<form className="schedule-form creation-form"/);
});
