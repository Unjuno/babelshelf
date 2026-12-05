import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Memory presentation has one screen owner while data and operations stay in the composition root',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('MemoryScreen.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function MemoryScreen/);
 assert.match(screen,/Memory path/);
 assert.match(screen,/Find files or text/);
 assert.match(screen,/Copied from chat/);
 assert.match(screen,/ScheduleRunDetails/);
 assert.match(screen,/NoteSources/);
 assert.match(prototype,/MemoryScreen view=\{memoryScreenView\} actions=\{memoryScreenActions\}/);
 assert.doesNotMatch(prototype,/aria-label="Memory path"|aria-label="Find files or text"|summary>Copied from chat/);
 assert.match(prototype,/function browseMemory\(/);
 assert.match(prototype,/function openNote\(/);
 assert.match(prototype,/onReadSources:\(\)=>knowledge\.all\(\)/);
 assert.match(prototype,/function itemActions\(/);
});
