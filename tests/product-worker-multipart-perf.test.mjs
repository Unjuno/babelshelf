import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { webcrypto, createHash } from 'node:crypto';
import { productWorker } from '../scripts/product-worker.mjs';

const origin = 'http://localhost:4180';
const build = '2222222222222222';
const sha = data => createHash('sha256').update(data).digest('hex');

function connectionDatabase(online = true) {
  let enabled = online;
  return {
    open() {
      const request = {};
      queueMicrotask(() => {
        const tx = {
          objectStore() {
            return {
              get() {
                const result = {};
                queueMicrotask(() => {
                  result.result = {
                    id: 'settings-connection',
                    state: 'active',
                    ui: { managed: true },
                    revisions: [{ path: 'Settings/connection.md', body: '# Connection\n\n```json\n' + JSON.stringify({ downloads: enabled, diagnosticLogs: false }) + '\n```\n' }],
                  };
                  result.onsuccess();
                  tx.oncomplete();
                });
                return result;
              },
            };
          },
        };
        request.result = { objectStoreNames: { contains: () => true }, transaction: () => tx, close() {} };
        request.onsuccess();
      });
      return request;
    },
  };
}

function storage() {
  const entries = new Map();
  return {
    entries,
    keys: async () => [...entries.keys()],
    delete: async name => entries.delete(name),
    open: async name => {
      if (!entries.has(name)) entries.set(name, new Map());
      const data = entries.get(name);
      return {
        match: async url => data.get(typeof url === 'string' ? url : url.url)?.clone(),
        put: async (url, r) => data.set(typeof url === 'string' ? url : url.url, r.clone()),
        delete: async url => data.delete(typeof url === 'string' ? url : url.url),
      };
    },
  };
}

function makeMultipartAsset() {
  const part1 = Buffer.from('AAAA-PART-ONE-BYTES');
  const part2 = Buffer.from('BBBB-PART-TWO-BYTES');
  const full = Buffer.concat([part1, part2]);
  const fullSha = sha(full);
  const p1Sha = sha(part1);
  const p2Sha = sha(part2);
  const file = {
    path: './assets/runtime-MULT1234.wasm',
    bytes: full.byteLength,
    sha256: fullSha,
    roles: ['speech', 'ocr'],
    parts: [
      { path: `./runtime-parts/${fullSha}-0000.bin`, bytes: part1.byteLength, sha256: p1Sha },
      { path: `./runtime-parts/${fullSha}-0001.bin`, bytes: part2.byteLength, sha256: p2Sha },
    ],
  };
  return { part1, part2, full, file };
}

function runWorker({ files, fetcher, caches, crypto }) {
  const handlers = {};
  const self = {
    registration: { scope: origin + '/', active: null },
    location: { origin, href: origin + '/sw.js' },
    clients: { claim: async () => {}, matchAll: async () => [] },
    skipWaiting: async () => {},
    addEventListener: (type, fn) => { handlers[type] = fn; },
  };
  vm.runInNewContext(
    productWorker({ build, files, remote: [] }),
    {
      self,
      caches,
      URL,
      Response,
      Headers,
      Blob,
      Uint8Array,
      setTimeout,
      clearTimeout,
      AbortController,
      ReadableStream,
      indexedDB: connectionDatabase(true),
      crypto,
      MessageChannel,
      fetch: fetcher,
    },
  );
  return { handlers };
}

function prepare(handlers, { role, operationId, clientId = 'tab-1' }) {
  const messages = [];
  let work;
  handlers.message({
    source: { type: 'window', id: clientId, url: origin + '/' },
    data: { type: 'prepare-product-assets', role, operationId, acquire: true },
    ports: [{ postMessage: value => messages.push(value) }],
    waitUntil: p => { work = p; },
  });
  return { work, messages };
}

test('multipart WASM preparation avoids redundant per-part and whole-file SHA-256 passes', async () => {
  const { part1, part2, full, file } = makeMultipartAsset();
  const caches = storage();
  let digestCalls = 0;
  const countedCrypto = {
    subtle: {
      async digest(alg, data) {
        digestCalls++;
        return webcrypto.subtle.digest(alg, data);
      },
    },
  };
  const { handlers } = runWorker({
    files: [file],
    caches,
    crypto: countedCrypto,
    fetcher: async url => {
      const href = typeof url === 'string' ? url : url.url;
      if (href.endsWith('-0000.bin')) return new Response(part1);
      if (href.endsWith('-0001.bin')) return new Response(part2);
      return new Response('missing', { status: 404 });
    },
  });

  const job = prepare(handlers, { role: 'speech', operationId: 'op-perf-123456' });
  await job.work;
  const final = job.messages.at(-1);
  assert.equal(final.status, 'prepared');
  // 2 parts * 2 (fetch verify + storage verify) + 1 merged verify + 1 final storage verify = 6 digests (down from 9 before).
  assert.equal(digestCalls, 6);

  // Verify the assembled WASM is cached and part entries are cleaned up.
  const pool = await caches.open('babelshelf-product-assets-v1');
  const assembled = await pool.match(`${origin}/.babelshelf-app-assets/${file.sha256}`);
  assert.ok(assembled);
  assert.deepEqual(Buffer.from(await assembled.arrayBuffer()), full);
  for (const part of file.parts) {
    assert.equal(await pool.match(`${origin}/.babelshelf-app-assets/${part.sha256}`), undefined);
  }
});

for (const firstRole of ['speech', 'ocr']) {
 test(`concurrent multipart WASM preparation preserves in-use parts when ${firstRole} finishes first`, {timeout: 10000}, async t => {
  const { part1, part2, file } = makeMultipartAsset();
  const caches = storage();
  const arrivals = [Promise.withResolvers(), Promise.withResolvers()];
  const releases = [Promise.withResolvers(), Promise.withResolvers()];
  let part2FetchCount = 0;
  t.after(() => { for (const gate of releases) gate.resolve(); });

  const { handlers } = runWorker({
    files: [file],
    caches,
    crypto: webcrypto,
    fetcher: async url => {
      const href = typeof url === 'string' ? url : url.url;
      if (href.endsWith('-0000.bin')) return new Response(part1);
      if (href.endsWith('-0001.bin')) {
        const index = part2FetchCount++;
        arrivals[index].resolve();
        await releases[index].promise;
        return new Response(part2);
      }
      return new Response('missing', { status: 404 });
    },
  });

  // Assign each fetch to a known job before starting the next one. Both
  // must hold part references before either is allowed to finish.
  const jobs = [];
  for (const role of ['speech', 'ocr']) {
    const index = jobs.length;
    const job = prepare(handlers, { role, operationId: 'op-race-' + role, clientId: 'tab-' + index });
    jobs.push(job);
    const arrived = await Promise.race([arrivals[index].promise.then(() => true), job.work.then(() => false)]);
    assert.ok(arrived, role + ' stopped before fetching part 2');
  }
  const first = firstRole === 'speech' ? 0 : 1;
  releases[first].resolve();
  await jobs[first].work;
  assert.equal(jobs[first].messages.at(-1).status, 'prepared');
  const pool = await caches.open('babelshelf-product-assets-v1');
  assert.ok(await pool.match(`${origin}/.babelshelf-app-assets/${file.parts[0].sha256}`));

  releases[1 - first].resolve();
  await jobs[1 - first].work;
  assert.equal(jobs[1 - first].messages.at(-1).status, 'prepared');
  assert.equal(part2FetchCount, 2);
  for (const part of file.parts) {
    assert.equal(await pool.match(`${origin}/.babelshelf-app-assets/${part.sha256}`), undefined);
  }
 });
}
