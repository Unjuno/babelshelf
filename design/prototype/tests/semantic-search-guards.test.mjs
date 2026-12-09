import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSemanticIndexStore } from '../src/semantic-index-store.ts';
import { indexSemanticSources } from '../src/semantic-search-service.ts';
import { createSemanticSearchRuntimeSessions } from '../src/semantic-search-session.ts';
import { createSemanticEmbeddingClient } from '../src/semantic-embedding-client.ts';

async function removeDatabase(name) {
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error('Database deletion blocked'));
  });
}

const makeSource = (overrides = {}) => ({
  id: 'note-1',
  state: 'active',
  revision: 1,
  title: 'Notes',
  path: 'Notes/a.md',
  body: 'A seed needs light and water.',
  ...overrides,
});

test('listMetadata() avoids vector deserialization, removeNotes() batches deletes, and AbortSignal cancels reads', async () => {
  const name = 'semantic-guards-store-' + crypto.randomUUID();
  const store = createSemanticIndexStore({ name });
  const origIndexGetAll = IDBIndex.prototype.getAll;
  const origTx = IDBDatabase.prototype.transaction;
  try {
    await store.replaceNote('m@1', 'n1', 1, [{ modelRevision: 'm@1', noteId: 'n1', revision: 1, start: 0, end: 10, vector: new Float32Array([1, 0]) }]);
    await store.replaceNote('m@1', 'n2', 2, [{ modelRevision: 'm@1', noteId: 'n2', revision: 2, start: 0, end: 12, vector: new Float32Array([0, 1]) }]);
    await store.replaceNote('m@1', 'n3', 1, [{ modelRevision: 'm@1', noteId: 'n3', revision: 1, start: 0, end: 8, vector: new Float32Array([1, 1]) }]);

    let indexGetAllCalls = 0;
    IDBIndex.prototype.getAll = function (...args) {
      indexGetAllCalls++;
      return origIndexGetAll.apply(this, args);
    };
    const meta = await store.listMetadata('m@1');
    assert.equal(indexGetAllCalls, 0, 'listMetadata must use getAllKeys, never getAll');
    assert.deepEqual(
      meta.map(m => [m.noteId, m.revision, m.start, m.end]).sort(),
      [['n1', 1, 0, 10], ['n2', 2, 0, 12], ['n3', 1, 0, 8]],
    );

    const ac = new AbortController();
    ac.abort();
    await assert.rejects(store.listMetadata('m@1', ac.signal), /Stopped/);
    await assert.rejects(store.list('m@1', ac.signal), /Stopped/);

    let rwTxCount = 0;
    IDBDatabase.prototype.transaction = function (stores, mode) {
      if (mode === 'readwrite') rwTxCount++;
      return origTx.call(this, stores, mode);
    };
    const deleted = await store.removeNotes('m@1', ['n1', 'n2', 'n1']);
    assert.equal(deleted, 2);
    assert.equal(rwTxCount, 1, 'removeNotes must delete multiple notes in one readwrite transaction');
    assert.deepEqual((await store.listMetadata('m@1')).map(m => m.noteId), ['n3']);
  } finally {
    IDBIndex.prototype.getAll = origIndexGetAll;
    IDBDatabase.prototype.transaction = origTx;
    await store.close();
    await removeDatabase(name);
  }
});

test('indexSemanticSources skips unchanged revisions, batches prunes, and rejects zero-norm or dimension drift', async () => {
  const name = 'semantic-guards-service-' + crypto.randomUUID();
  const store = createSemanticIndexStore({ name });
  try {
    const a = makeSource({ id: 'note-a', body: 'Alpha seed body.' });
    const b = makeSource({ id: 'note-b', body: 'Beta seed body.' });
    let embedCalls = 0;
    const embed = async texts => {
      embedCalls++;
      return texts.map(() => [1, 0]);
    };

    await indexSemanticSources([a, b], { modelRevision: 'm@1', store, embed, batchSize: 1 });
    assert.equal(embedCalls, 2);

    // Re-indexing identical revisions skips embed() completely.
    embedCalls = 0;
    let listCalls = 0;
    const spyStore = {
      replaceNote: store.replaceNote.bind(store),
      list: async (...args) => { listCalls++; return store.list(...args); },
      listMetadata: store.listMetadata.bind(store),
      removeNote: store.removeNote.bind(store),
      removeNotes: store.removeNotes.bind(store),
    };
    const res = await indexSemanticSources([a, b], { modelRevision: 'm@1', store: spyStore, embed, batchSize: 1 });
    assert.equal(embedCalls, 0, 'unchanged revisions must not re-embed');
    assert.equal(listCalls, 0, 'indexSemanticSources must use listMetadata instead of full list');
    assert.equal(res.sources, 2);

    // Zero-norm vector is rejected and leaves existing index intact.
    const a2 = makeSource({ id: 'note-a', revision: 2, body: 'Updated alpha body.' });
    await assert.rejects(
      indexSemanticSources([a2, b], { modelRevision: 'm@1', store, embed: async () => [[0, 0]] }),
      /Invalid embedding vector/,
    );
    assert.deepEqual((await store.listMetadata('m@1')).find(m => m.noteId === 'note-a')?.revision, 1);

    // Cross-batch dimension drift is rejected.
    const c = makeSource({ id: 'note-c', revision: 1, body: 'Gamma body.' });
    let batchNum = 0;
    await assert.rejects(
      indexSemanticSources([a2, b, c], {
        modelRevision: 'm@1',
        store,
        batchSize: 1,
        embed: async () => (++batchNum === 1 ? [[1, 0]] : [[1, 0, 0]]),
      }),
      /Embedding dimensions changed/,
    );
  } finally {
    await store.close();
    await removeDatabase(name);
  }
});

test('createSemanticSearchRuntimeSessions prevents ABA concurrent model-switch races', async () => {
  let resolveCloseA;
  const closeAPromise = new Promise(resolve => { resolveCloseA = resolve; });
  const created = [];
  const closed = [];
  const sessions = createSemanticSearchRuntimeSessions(async model => {
    const instance = {
      model,
      id: `${model}#${created.filter(m => m === model).length + 1}`,
      closed: false,
      async close() {
        if (model === 'search-a') await closeAPromise;
        this.closed = true;
        closed.push(this.id);
      },
    };
    created.push(model);
    return instance;
  });

  const first = await sessions.get('search-a');
  assert.equal(first.id, 'search-a#1');

  // Trigger A -> B -> C -> B while A.close() is still pending.
  const p1 = sessions.get('search-b');
  const p2 = sessions.get('search-c');
  const p3 = sessions.get('search-b');
  resolveCloseA();

  const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
  assert.equal(r1, r2);
  assert.equal(r2, r3);
  assert.equal(r1.model, 'search-b');
  assert.equal(r1.closed, false, 'returned runtime must remain open');
  assert.deepEqual(created, ['search-a', 'search-b'], 'search-b must be created only once');
  assert.deepEqual(closed, ['search-a#1']);

  await sessions.close();
  assert.equal(r1.closed, true);
});

test('createSemanticEmbeddingClient does not mark loaded=true when aborted between done message and microtask', async () => {
  let terminated = 0;
  let lastId = 0;
  const worker = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    postMessage(msg) { lastId = msg.id; },
    terminate() { terminated++; },
  };
  const client = createSemanticEmbeddingClient(worker);
  const loadPromise = client.load();

  // Synchronously deliver done, then immediately abort before microtasks drain.
  worker.onmessage({ data: { id: lastId, type: 'done', value: { model: 'm' } } });
  client.abort();

  await assert.rejects(loadPromise, /Stopped/);
  assert.equal(client.loaded, false);
  assert.equal(client.failed, true);
  assert.equal(terminated, 1);
});
