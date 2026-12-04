import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../src/',import.meta.url);

test('processing history presentation belongs to its sheet and storage remains in the app owner',async()=>{
 const [sheet,prototype]=await Promise.all([
  readFile(new URL('ProcessingHistorySheet.tsx',root),'utf8'),
  readFile(new URL('Prototype.tsx',root),'utf8'),
 ]);
 assert.match(sheet,/export function ProcessingHistorySheet/);
 assert.match(sheet,/No processing history/);
 assert.match(sheet,/Result · review required/);
 assert.match(sheet,/onRefresh/);
 assert.match(sheet,/onClose/);
 assert.doesNotMatch(prototype,/No processing history|Result · review required/);
 assert.match(prototype,/knowledge\.processingHistory\(\)/);
 assert.match(prototype,/ProcessingHistorySheet/);
});
