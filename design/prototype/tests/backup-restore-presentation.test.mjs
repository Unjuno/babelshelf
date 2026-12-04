import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../src/',import.meta.url);

test('backup restore review rendering is isolated while restore commits remain app-owned',async()=>{
 const [sheet,prototype]=await Promise.all([
  readFile(new URL('BackupRestoreSheet.tsx',root),'utf8'),
  readFile(new URL('Prototype.tsx',root),'utf8'),
 ]);
 assert.match(sheet,/export function BackupRestoreSheet/);
 assert.match(sheet,/Existing kept/);
 assert.match(sheet,/Restore as revision/);
 assert.match(sheet,/History retained · Downloads off · No model preparation/);
 assert.match(sheet,/restoreConflictLabel\(conflict\)/);
 assert.match(sheet,/import type \{BackupRestoreReview\} from '\.\/backup-contract\.ts'/);
 assert.doesNotMatch(sheet,/KnowledgeStore/);
 assert.match(prototype,/BackupRestoreSheet review=\{restoreReview\}/);
 assert.match(prototype,/knowledge\.restore\(restoreText,restoreReview\.expected,mode\)/);
 assert.match(prototype,/knowledge\.restoreNote\(restoreText,restoreReview\.expected,reviewingNote\)/);
 assert.match(prototype,/knowledge\.restoreSettings\(restoreText,restoreReview\.expected\)/);
 assert.doesNotMatch(prototype,/Restore as revision|History retained · Downloads off/);
});
