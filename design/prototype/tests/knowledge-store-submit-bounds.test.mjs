import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KnowledgeStore } from '../src/knowledge-store.ts';
import { appendTurn, emptyDialogue } from '../src/conversation.ts';
import { turnActivityMetaKey, turnActivityPageKey } from '../src/turn-activity-pages.ts';

async function deleteDatabase(name) {
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error('Test database deletion blocked'));
  });
}

test('submitInput() reads only bounded ui-v1-original-* runs and targeted settings keys', async () => {
  const name = 'knowledge-store-submit-bounds-' + crypto.randomUUID();
  const store = new KnowledgeStore(name);
  const origGetAll = IDBObjectStore.prototype.getAll;
  const origGetAllKeys = IDBObjectStore.prototype.getAllKeys;

  try {
    const db = await store.open();
    // Seed unrelated runs (turn activity, corrections) and unrelated settings keys.
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['runs', 'settings'], 'readwrite');
      const runs = tx.objectStore('runs');
      runs.put({ schema: 1, type: 'turn-activity-meta', turnId: 'old-turn', count: 1 }, turnActivityMetaKey('old-turn'));
      runs.put({ schema: 1, type: 'turn-activity-page', turnId: 'old-turn', page: 0, items: [{ payload: 'X'.repeat(4096) }] }, turnActivityPageKey('old-turn', 0));
      runs.put({ schema: 1, type: 'note-correction', id: 'c1', noteId: 'n1', appliedAt: '2026-12-09T00:00:00.000Z', status: 'applied' }, 'ui-v1-correction-c1');
      tx.objectStore('settings').put({ unrelated: 'Y'.repeat(4096) }, 'ui-v1-unrelated-setting');
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });

    const unboundedCalls = [];
    IDBObjectStore.prototype.getAll = function (query, count) {
      if ((this.name === 'runs' || this.name === 'settings') && query === undefined) {
        unboundedCalls.push({ store: this.name, method: 'getAll' });
      }
      return origGetAll.call(this, query, count);
    };
    IDBObjectStore.prototype.getAllKeys = function (query, count) {
      if ((this.name === 'runs' || this.name === 'settings') && query === undefined) {
        unboundedCalls.push({ store: this.name, method: 'getAllKeys' });
      }
      return origGetAllKeys.call(this, query, count);
    };

    const next = appendTurn(emptyDialogue(), { id: 'turn-1', user: 'Hello', attachments: [] });
    await store.submitInput(undefined, next, []);

    assert.deepEqual(unboundedCalls, [], 'submitInput must not perform unbounded getAll/getAllKeys on runs or settings');
    const savedDialogue = await store.getState('dialogue');
    assert.equal(savedDialogue.turns.length, 1);
    assert.equal(savedDialogue.turns[0].user, 'Hello');
  } finally {
    IDBObjectStore.prototype.getAll = origGetAll;
    IDBObjectStore.prototype.getAllKeys = origGetAllKeys;
    store.close();
    await deleteDatabase(name);
  }
});
