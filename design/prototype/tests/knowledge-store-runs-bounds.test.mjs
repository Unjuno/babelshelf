import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KnowledgeStore } from '../src/knowledge-store.ts';
import { appendTurn, emptyDialogue } from '../src/conversation.ts';
import { turnActivityMetaKey, turnActivityPageKey, turnActivityIndexKey } from '../src/turn-activity-pages.ts';

async function deleteDatabase(name) {
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error('Test database deletion blocked'));
  });
}

test('corrections() and deleteConversation() avoid unbounded runs.getAll() scans and never read ui-v1-original-* blobs', async () => {
  const name = 'knowledge-store-runs-bounds-' + crypto.randomUUID();
  const store = new KnowledgeStore(name);
  const origGetAll = IDBObjectStore.prototype.getAll;
  const origGet = IDBObjectStore.prototype.get;

  try {
    const now = '2026-12-09T00:00:00.000Z';
    let sessions = await store.ensureConversationSessions(now);
    let dialogue = appendTurn(emptyDialogue(), { id: 'keep-turn', user: 'Keep', answer: 'Kept' });
    await store.setState('dialogue', dialogue);

    const created = await store.createConversation('drop-conv', now, sessions, dialogue);
    sessions = created.sessions;
    dialogue = appendTurn(created.dialogue, { id: 'drop-turn', user: 'Drop', answer: 'Dropped' });
    await store.setState('dialogue', dialogue);

    // Seed runs store with a large OriginalAsset, a note-correction receipt, canonical turn activity, and a legacy fixture key.
    const db = await store.open();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('runs', 'readwrite');
      const runs = tx.objectStore('runs');
      runs.put({ id: 'asset-1', base64: 'A'.repeat(1024) }, 'ui-v1-original-asset-1');
      runs.put(
        { schema: 1, type: 'note-correction', id: 'corr-1', noteId: 'note-1', appliedAt: now, status: 'applied' },
        'ui-v1-correction-corr-1',
      );
      runs.put({ schema: 1, type: 'turn-activity-meta', turnId: 'drop-turn', count: 1 }, turnActivityMetaKey('drop-turn'));
      runs.put({ schema: 1, type: 'turn-activity-page', turnId: 'drop-turn', page: 0, items: [] }, turnActivityPageKey('drop-turn', 0));
      runs.put({ schema: 1, type: 'turn-activity-index', turnId: 'drop-turn', id: 'act-1', page: 0 }, turnActivityIndexKey('drop-turn', 'act-1'));
      runs.put({ schema: 1, type: 'turn-activity-meta', turnId: 'keep-turn', count: 1 }, turnActivityMetaKey('keep-turn'));
      runs.put({ schema: 1, type: 'turn-activity-meta', turnId: 'drop-turn', count: 0 }, 'fixture-legacy-activity');
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });

    const runsGetAllQueries = [];
    const runsGetKeys = [];
    IDBObjectStore.prototype.getAll = function (query, count) {
      if (this.name === 'runs') runsGetAllQueries.push(query ?? null);
      return origGetAll.call(this, query, count);
    };
    IDBObjectStore.prototype.get = function (key) {
      if (this.name === 'runs') runsGetKeys.push(key);
      return origGet.call(this, key);
    };

    // 1. corrections() must use a bounded IDBKeyRange for ui-v1-correction-* (never unbounded null).
    const receipts = await store.corrections('note-1');
    assert.equal(receipts.length, 1);
    assert.equal(receipts[0].id, 'corr-1');
    assert.equal(runsGetAllQueries.length, 1);
    assert.ok(runsGetAllQueries[0] instanceof IDBKeyRange);
    assert.equal(runsGetAllQueries[0].lower, 'ui-v1-correction-');

    // 2. deleteConversation() must never call runs.getAll() and must never read ui-v1-original-asset-1.
    runsGetAllQueries.length = 0;
    runsGetKeys.length = 0;
    await store.deleteConversation('drop-conv', 'legacy', sessions, dialogue, '2026-12-09T01:00:00.000Z');
    assert.deepEqual(runsGetAllQueries, []);
    assert.equal(runsGetKeys.includes('ui-v1-original-asset-1'), false);

    // Restore prototypes before verifying final snapshot.
    IDBObjectStore.prototype.getAll = origGetAll;
    IDBObjectStore.prototype.get = origGet;

    const snapshot = await store.snapshot();
    const remainingKeys = snapshot.runs.map(entry => entry.key).sort();
    assert.deepEqual(remainingKeys, [
      'ui-v1-correction-corr-1',
      'ui-v1-original-asset-1',
      turnActivityMetaKey('keep-turn'),
    ].sort());
  } finally {
    IDBObjectStore.prototype.getAll = origGetAll;
    IDBObjectStore.prototype.get = origGet;
    store.close();
    await deleteDatabase(name);
  }
});
