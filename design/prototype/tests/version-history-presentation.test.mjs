import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../src/',import.meta.url);

test('version history rendering belongs to its focused sheet while correction and edit policy remain in the app owner',async()=>{
 const [sheet,prototype]=await Promise.all([
  readFile(new URL('VersionHistorySheet.tsx',root),'utf8'),
  readFile(new URL('Prototype.tsx',root),'utf8'),
 ]);
 assert.match(sheet,/export function VersionHistorySheet/);
 assert.match(sheet,/Correction · v/);
 assert.match(sheet,/Backup history ·/);
 assert.match(sheet,/Edit from v/);
 assert.match(sheet,/onExport/);
 assert.match(prototype,/VersionHistorySheet/);
 assert.match(prototype,/canUndoCorrection\(receipt,current\)/);
 assert.match(prototype,/beginEdit\(current\);memoryFileEdit\.setBody\(body\)/);
 assert.doesNotMatch(prototype,/Correction · v\{receipt\.beforeVersion\}/);
 assert.doesNotMatch(prototype,/Backup history · \{record\.source\.revisions\.length\}/);
});
