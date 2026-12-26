import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createNote, makeBackup, withdrawNote} from '../../../dist/core.js';
import {parseStateBackup} from '../src/backup-state.ts';
import {createHistoricalSourceRefsValidator, validateHistoricalSourceRefs} from '../src/historical-source-refs.ts';
import {KnowledgeStore} from '../src/knowledge-store.ts';
import {originalKey, originalNote, prepareOriginal, validateOriginalLinks} from '../src/original-assets.ts';

function fakeTxSnapshot(current, written) {
 return {
  objectStore(name) {
   return {
    getAll() {
     const req = {readyState: 'pending', result: name === 'notes' ? current.notes : current[name].map(e => e.value), onsuccess: null};
     queueMicrotask(() => {
      req.readyState = 'done';
      req.onsuccess?.();
     });
     return req;
    },
    getAllKeys() {
     const req = {readyState: 'pending', result: current[name].map(e => e.key), onsuccess: null};
     queueMicrotask(() => {
      req.readyState = 'done';
      req.onsuccess?.();
     });
     return req;
    },
    add(value) {
     written.push({store: name, value});
    }
   };
  },
  abort() {
   this._aborted = true;
   queueMicrotask(() => this.onabort?.());
  },
  set oncomplete(fn) {
   this._oncomplete = fn;
   setTimeout(() => {
    if (!this._aborted) fn();
   }, 0);
  },
  onabort: null,
  onerror: null
 };
}

test('parseStateBackup rejects legacy schema-1 backup containing attachmentText', async () => {
 const note = createNote({path: 'Attachments/readme.md', body: 'hello'});
 note.attachmentText = {
  assetId: note.id,
  assetRevision: 1,
  sha256: 'a'.repeat(64),
  processor: 'utf-8-textdecoder-v1',
  status: 'complete',
  start: 0,
  end: 5,
  unit: 'bytes',
  noteRevision: 1
 };
 const legacy = await makeBackup([note]);
 await assert.rejects(parseStateBackup(JSON.stringify(legacy)), /Originals require state backup/);
});

test('schema-1 restore enforces full validateState on merged notes (rejects invalid managed preference)', async () => {
 const badPref = createNote({path: 'Settings/appearance.md', body: 'not a valid appearance preference'});
 badPref.id = 'settings-appearance';
 badPref.ui = {managed: true};
 const legacy = await makeBackup([badPref]);
 const written = [];
 const fakeStore = Object.create(KnowledgeStore.prototype);
 fakeStore.startTransaction = async () => fakeTxSnapshot({notes: [], settings: [], runs: []}, written);
 await assert.rejects(fakeStore.restore(JSON.stringify(legacy)));
 assert.equal(written.length, 0);
});

test('validateHistoricalSourceRefs and createHistoricalSourceRefsValidator validate withdrawn notes, mediaSource links, and reject malformed refs', async () => {
 const textAsset = await prepareOriginal(new File(['Raw text body'], 'doc.txt', {type: 'text/plain'}));
 const origNote = withdrawNote(originalNote(textAsset), 1);
 const derived = withdrawNote({
  ...createNote({path: 'Inbox/derived.md', body: 'Derived excerpt'}),
  mediaSource: {id: textAsset.id, revision: 1, sha256: textAsset.sha256}
 }, 1);
 const notes = [origNote, derived];
 const validRef = [{noteId: derived.id, revision: 1, start: 0, end: 7, quote: 'Derived'}];

 const check = createHistoricalSourceRefsValidator(notes);
 assert.doesNotThrow(() => check([]));
 assert.doesNotThrow(() => check(validRef));
 assert.doesNotThrow(() => validateHistoricalSourceRefs(notes, validRef));

 // Tampered mediaSource sha256 must fail even when projected active
 const brokenDerived = {...derived, mediaSource: {id: textAsset.id, revision: 1, sha256: '0'.repeat(64)}};
 assert.throws(() => validateHistoricalSourceRefs([origNote, brokenDerived], validRef), /Invalid backup source reference/);

 // Non-object ref item must throw cleanly
 assert.throws(() => check([null]), /Invalid backup source reference/);
 assert.throws(() => check(['not-an-object']), /Invalid backup source reference/);
});

test('original validation retains encoded metadata only, even for text payloads', async () => {
 const textAsset = await prepareOriginal(new File(['Hello text'], 'hello.txt', {type: 'text/plain'}));
 const binAsset = await prepareOriginal(new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'pixel.png', {type: 'image/png'}));
 const notes = [originalNote(textAsset), originalNote(binAsset)];
 const runs = [
  {key: originalKey(textAsset.id), value: textAsset},
  {key: originalKey(binAsset.id), value: binAsset}
 ];
 const links = validateOriginalLinks(notes, [], runs);
 for (const asset of [textAsset, binAsset]) {
  const snapshot = links.get(asset.id);
  assert.notEqual(snapshot, asset);
  assert.ok(Object.isFrozen(snapshot));
  assert.deepEqual(snapshot, asset);
  assert.ok(!Object.isFrozen(asset));
 }

 const src = fs.readFileSync(new URL('../src/original-assets.ts', import.meta.url), 'utf8');
 assert.doesNotMatch(src, /verifiedBytes|(?:Weak)?Map<[^>]*Uint8Array/);
 assert.match(src, /originalNoteWithBytes\(asset,bytes\)/);
});

test('KnowledgeStore guards open()/close() race with openEpoch and closes stale IDBDatabase', () => {
 const src = fs.readFileSync(new URL('../src/knowledge-store.ts', import.meta.url), 'utf8');
 assert.match(src, /private openEpoch\s*=\s*0/);
 assert.match(src, /epoch\s*!==\s*this\.openEpoch/);
 assert.match(src, /closeDB\(database\)/);
 assert.match(src, /close\(\)\s*\{\s*this\.openEpoch\+\+/);
});
