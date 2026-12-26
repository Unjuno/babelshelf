import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {restoreAdditions,restoreCount} from '../src/backup-conflicts.ts';

test('backup review and completion distinguish note records from linked entries',()=>{
 assert.equal(restoreCount(1,'original'),'1 original');
 assert.equal(restoreCount(0,'original'),'0 originals');
 assert.equal(restoreCount(1,'conflict'),'1 conflict');
 assert.equal(restoreAdditions({notes:0,settings:0,runs:0}),'');
 assert.equal(restoreAdditions({notes:0,settings:1,runs:0}),'1 linked entry');
 assert.equal(restoreAdditions({notes:1,settings:0,runs:1}),'1 record · 1 linked entry');
 assert.equal(restoreAdditions({notes:2,settings:1,runs:2}),'2 records · 3 linked entries');
});

const root=new URL('../src/',import.meta.url);

test('backup restore review and operation sequencing have separate owners',async()=>{
 const [sheet,prototype,workflow,localActions]=await Promise.all([
  readFile(new URL('BackupRestoreSheet.tsx',root),'utf8'),
  readFile(new URL('Prototype.tsx',root),'utf8'),
  readFile(new URL('use-backup-restore-workflow.ts',root),'utf8'),
  readFile(new URL('LocalFileActions.tsx',root),'utf8'),
 ]);
 assert.match(sheet,/export function BackupRestoreSheet/);
 assert.match(sheet,/Existing kept/);
 assert.match(sheet,/Restore as revision/);
 assert.match(sheet,/History retained · Downloads off · No model preparation/);
 assert.match(sheet,/restoreConflictLabel\(conflict\)/);
 assert.match(sheet,/import type \{BackupRestoreAction,BackupRestoreReview\} from '\.\/backup-contract\.ts'/);
 assert.doesNotMatch(sheet,/KnowledgeStore/);
 assert.match(prototype,/BackupRestoreSheet review=\{restoreReview\}/);
 assert.match(prototype,/useBackupRestoreWorkflow\(/);
 assert.match(prototype,/restore:\(text,expected,mode\)=>knowledge\.restore\(text,expected,mode\)/);
 assert.match(prototype,/onRestoreBackup=\{backupWorkflow\.chooseFile\}/);
 assert.match(prototype,/backupInputRef=\{backupWorkflow\.inputRef\}/);
 assert.match(prototype,/onAction=\{backupWorkflow\.handleAction\}/);
 assert.match(workflow,/ports\.restore\(text, review\.expected, mode\)/);
 assert.match(workflow,/ports\.restoreNote\(text, review\.expected, reviewingNote\)/);
 assert.match(workflow,/ports\.restoreSettings\(text, review\.expected\)/);
 assert.match(workflow,/operationLock\.current/);
 assert.match(localActions,/ref=\{backupInputRef\}/);
 assert.match(localActions,/function backupPickerStatusRole\(/);
 assert.match(localActions,/startsWith\('No backup selected'\).*\?'status':'alert'/);
 assert.doesNotMatch(prototype,/Restore as revision|History retained · Downloads off/);
 assert.doesNotMatch(prototype,/previewRestore\(|const restoreFile=useRef/);
});
