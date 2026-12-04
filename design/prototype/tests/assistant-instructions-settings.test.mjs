import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('assistant instructions view presents draft state while Prototype owns validation and saving',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('AssistantInstructionsSettings.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function AssistantInstructionsSettings/);
 for(const label of ['Assistant instructions','Answer and workflow only · app rules stay fixed','Over 2,048 bytes','Save instructions','Changed elsewhere · draft kept','Saved version','Discard instruction changes'])assert.ok(screen.includes(label),`missing ${label}`);
 assert.match(screen,/aria-label="Assistant instructions"/);
 assert.match(screen,/aria-label="Discard instruction changes"/);
 assert.doesNotMatch(screen,/validateHarnessGuidance|harnessGuidanceBytes|saveHarnessGuidance|updatePreference|KnowledgeStore|indexedDB/);
 assert.match(prototype,/<AssistantInstructionsSettings draft=\{harnessGuidanceDraft\}/);
 assert.match(prototype,/saveDisabled=\{settingsNeedRecovery\|\|storagePending\|\|!storageReady\|\|!validateHarnessGuidance\(harnessGuidanceDraft\)/);
 assert.match(prototype,/onSave=\{\(\)=>void saveHarnessGuidance\(\)\}/);
 assert.match(prototype,/onDiscard=\{guidanceDraft\.discard\}/);
 assert.doesNotMatch(prototype,/<section aria-label='Assistant instructions'>/);
});
