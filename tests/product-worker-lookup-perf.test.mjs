import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { webcrypto, createHash } from 'node:crypto';
import { productWorker } from '../scripts/product-worker.mjs';

const origin = 'http://localhost:4180';
const previous = '1111111111111111';
const current = '2222222222222222';
const sha = data => createHash('sha256').update(data).digest('hex');
const pinned = (path, body) => ({ path, bytes: Buffer.byteLength(body), sha256: sha(body), shell: true });

function instrumentedStorage() {
  const entries = new Map();
  const opened = [];
  let keysCalls = 0;
  return {
    entries,
    opened,
    get keysCalls() { return keysCalls; },
    resetCounters() { opened.length = 0; keysCalls = 0; },
    async keys() { keysCalls++; return [...entries.keys()]; },
    async open(name) {
      opened.push(name);
      if (!entries.has(name)) entries.set(name, new Map());
      const map = entries.get(name);
      return {
        async match(key) {
          const v = map.get(typeof key === 'string' ? key : key.url);
          return v ? v.clone() : undefined;
        },
        async put(key, response) {
          map.set(typeof key === 'string' ? key : key.url, response.clone());
        },
        async delete(key) {
          return map.delete(typeof key === 'string' ? key : key.url);
        },
      };
    },
  };
}

async function createHarness({ files, caches = instrumentedStorage(), build = current, bodyMap = {} } = {}) {
  const handlers = {};
  let digestCalls = 0;
  const wrappedCrypto = {
    subtle: {
      async digest(algo, data) {
        digestCalls++;
        return webcrypto.subtle.digest(algo, data);
      },
    },
  };
  const code = productWorker({ build, files, remote: [] });
  const context = {
    self: {
      location: { origin, href: origin + '/sw.js' },
      registration: { scope: origin + '/', active: null },
      clients: { async claim() {}, async matchAll() { return []; } },
      skipWaiting: async () => {},
      addEventListener(type, fn) { handlers[type] = fn; },
    },
    caches,
    crypto: wrappedCrypto,
    URL,
    Response,
    Request,
    Headers,
    ReadableStream,
    AbortController,
    DOMException,
    MessageChannel,
    setTimeout,
    clearTimeout,
    fetch: async url => {
      const path = '.' + new URL(String(url)).pathname;
      if (path in bodyMap) return new Response(bodyMap[path], { status: 200 });
      return new Response('missing', { status: 404 });
    },
  };
  vm.runInNewContext(code, context);
  return {
    handlers,
    caches,
    get digestCalls() { return digestCalls; },
    resetDigestCalls() { digestCalls = 0; },
    async install() {
      let p;
      handlers.install({ waitUntil(promise) { p = promise; } });
      await p;
    },
    async request(pathname, mode = 'cors') {
      let p;
      handlers.fetch({
        request: { url: origin + pathname, method: 'GET', mode, destination: '' },
        respondWith(promise) { p = promise; },
      });
      return p;
    },
  };
}

test('immutable asset fetch checks SHARED pool before scanning historical caches', async () => {
  const indexBody = '<!doctype html><title>App</title>';
  const assetBody = 'export const x = 42;';
  const files = [pinned('./index.html', indexBody), pinned('./assets/main-ABCDEFGH.js', assetBody)];
  const caches = instrumentedStorage();
  // Seed a previous generation cache so historicalAsset() would have to open it if called first.
  const oldCache = await caches.open('babelshelf-product-' + previous);
  await oldCache.put(origin + '/assets/main-ABCDEFGH.js', new Response('stale'));

  const h = await createHarness({
    files,
    caches,
    bodyMap: { './index.html': indexBody, './assets/main-ABCDEFGH.js': assetBody },
  });
  await h.install();

  caches.resetCounters();
  h.resetDigestCalls();
  const res = await h.request('/assets/main-ABCDEFGH.js');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), assetBody);
  assert.equal(caches.keysCalls, 0, 'must not enumerate historical caches when SHARED pool has verified asset');
  assert.equal(caches.opened.includes('babelshelf-product-' + previous), false);
  assert.equal(h.digestCalls, 1, 'must hash the verified SHARED copy exactly once');
});

test('navigation verifies index.html once via verifyAppShell instead of hashing it twice', async () => {
  const indexBody = '<!doctype html><title>App</title>';
  const assetBody = 'export const y = 1;';
  const files = [pinned('./index.html', indexBody), pinned('./assets/entry-ABCDEFGH.js', assetBody)];
  const h = await createHarness({
    files,
    bodyMap: { './index.html': indexBody, './assets/entry-ABCDEFGH.js': assetBody },
  });
  await h.install();

  h.resetDigestCalls();
  const res = await h.request('/', 'navigate');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), indexBody);
  // 2 files in INSTALL_FILES -> exactly 2 SHA-256 digests (not 3 from re-verifying index.html)
  assert.equal(h.digestCalls, 2);
});

test('repair-app-shell skips historical cache scans when direct and shared assets are already valid', async () => {
  const indexBody = '<!doctype html><title>App</title>';
  const assetBody = 'export const z = 2;';
  const files = [pinned('./index.html', indexBody), pinned('./assets/app-ABCDEFGH.js', assetBody)];
  const caches = instrumentedStorage();
  const oldCache = await caches.open('babelshelf-product-' + previous);
  await oldCache.put(origin + '/assets/app-ABCDEFGH.js', new Response('stale-previous-copy'));

  const h = await createHarness({
    files,
    caches,
    bodyMap: { './index.html': indexBody, './assets/app-ABCDEFGH.js': assetBody },
  });
  await h.install();

  caches.resetCounters();
  h.resetDigestCalls();
  let reply, work;
  h.handlers.message({
    source: { type: 'window', id: 'tab-1', url: origin + '/' },
    data: { type: 'repair-app-shell', localOnly: true, operationId: 'repair-opt-1234' },
    ports: [{ postMessage(v) { reply = v; } }],
    waitUntil(p) { work = p; },
  });
  await work;
  assert.equal(reply.status, 'ready');
  assert.equal(caches.keysCalls, 0, 'healthy repair must not scan historical caches');
  assert.equal(caches.opened.includes('babelshelf-product-' + previous), false);
  assert.equal(h.digestCalls, 2, 'each healthy shell file should be verified at most once');
});
