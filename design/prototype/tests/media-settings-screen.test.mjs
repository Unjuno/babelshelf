import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Media reading presentation is isolated from capability and asset operations',async()=>{
 const [screen,prototype,guidance]=await Promise.all([
  readFile(new URL('MediaSettingsScreen.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
  readFile(new URL('model-file-guidance.ts',source),'utf8'),
 ]);
 assert.match(screen,/export function MediaSettingsScreen/);
 assert.match(screen,/aria-label="Media reading"/);
 assert.match(screen,/actions\.chooseFiles\('audio\/\*'\)/);
 assert.match(screen,/actions\.openModelSettings\('vision'\)/);
 assert.match(screen,/actions\.checkPdfReader/);
 assert.doesNotMatch(screen,/manageAssets|assetAction|runtimeAssetsReady|indexedDB|KnowledgeStore/);
 assert.match(guidance,/export type MediaReadingStatus/);
 assert.match(prototype,/settingsPanel==='media'\?<MediaSettingsScreen status=\{mediaStatus\}/);
 assert.match(prototype,/checkPdfReader:\(\)=>void manageAssets\('runtime\.prepare',undefined,!downloads,'pdf'\)/);
 assert.doesNotMatch(prototype,/aria-label="Media reading"/);
});
