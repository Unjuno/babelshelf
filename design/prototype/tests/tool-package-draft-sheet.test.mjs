import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('tool package draft sheet and authoring hook own the authoring lifecycle while Prototype adapts product ports',async()=>{
 const [sheet,prototype,types,authoring,contract,packageSource]=await Promise.all([
  readFile(new URL('ToolPackageDraftSheet.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
  readFile(new URL('custom-tool-types.ts',source),'utf8'),
  readFile(new URL('use-tool-package-authoring.ts',source),'utf8'),
  readFile(new URL('tool-package-authoring-contract.ts',source),'utf8'),
  readFile(new URL('custom-tool-package.ts',source),'utf8'),
 ]);
 assert.match(sheet,/export function ToolPackageDraftSheet/);
 for(const label of ['Tool idea','Tool ID','Tool title','Tool instructions','Tool input schema','Tool code','Local access','Draft with selected model','Save files'])assert.ok(sheet.includes(label),`missing ${label}`);
 assert.match(sheet,/tool-package-authoring-contract/);
 assert.match(sheet,/CUSTOM_TOOL_CAPABILITIES\.map/);
 assert.doesNotMatch(sheet,/KnowledgeStore|indexedDB|createCustomToolPackageFiles|inspectCustomToolPackage|draftCustomToolPackage|setSheet\(/);
 assert.match(types,/export const CUSTOM_TOOL_CAPABILITIES/);
 assert.match(contract,/export type ToolPackageDraftView/);
 assert.match(contract,/CUSTOM_TOOL_STARTER_INPUT_SCHEMA_TEXT/);
 assert.match(packageSource,/from '\.\/tool-package-authoring-contract\.ts'/);
 assert.match(authoring,/export function useToolPackageAuthoring/);
 assert.match(authoring,/dirty=draft\.id!==CUSTOM_TOOL_STARTER_ID/);
 assert.match(authoring,/isModelCurrent\(selected\)/);
 assert.match(authoring,/if\(generationLock\.current\)return/);
 assert.match(authoring,/function stop\(\)\{if\(generationLock\.current\)portsRef\.current\.stop\(\);\}/);
 assert.match(prototype,/sheet==='tool-package'\?toolImportReview\?<ToolImportReview/);
 assert.match(prototype,/<ToolPackageDraftSheet/);
 assert.match(prototype,/useToolPackageAuthoring\(/);
 assert.match(prototype,/onChange=\{updateToolPackageDraft\}/);
 assert.match(prototype,/onCapabilityToggle=\{toggleToolPackageCapability\}/);
 assert.doesNotMatch(prototype,/setToolPackage(?:Id|Title|Instructions|InputSchema|Code|Capabilities|SuggestedCapabilities|Idea|Drafting)\(/);
 assert.doesNotMatch(prototype,/async function draftToolPackage\(/);
 assert.doesNotMatch(prototype,/const toolPackageDirty=/);
 assert.match(prototype,/async function saveToolPackage\(/);
 assert.match(prototype,/createCustomToolPackageFiles\(/);
 assert.match(prototype,/isModelCurrent:selected=>model===selected&&bonsai\.loaded===selected/);
 assert.doesNotMatch(prototype,/sheet==='tool-package'\?toolImportReview\?<ToolImportReview[^]*?<form className="schedule-form creation-form"/);
});
