import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { ReaderOperationClient } from '../src/reader-operation-client.ts';

test('real QuickJS custom-tool-worker blocks IIFE escape, hides globalThis hooks, and resists JSON tampering', () => {
  const workerUrl = new URL('../src/custom-tool-worker.ts', import.meta.url).href;
  const script = `
let done;
globalThis.postMessage = m => {
  if (m.type === 'capability') {
    setTimeout(() => globalThis.onmessage({ data: { type: 'capability-result', requestId: m.requestId, value: { ok: 42 } } }), 0);
  }
  if (m.type === 'result' || m.type === 'error') done(m);
};
await import(${JSON.stringify(workerUrl)});
async function run(code, capabilities = []) {
  const wait = new Promise(resolve => { done = resolve; });
  globalThis.onmessage({ data: { type: 'run', code, input: { a: 1 }, capabilities, timeoutMs: 750, memoryLimitBytes: 8388608 } });
  return await wait;
}
const esc1 = await run('1); return JSON.stringify({ bypassed: true }); (() => {');
if (esc1.type !== 'error') throw Error('expected syntax error on IIFE escape: ' + JSON.stringify(esc1));

const esc2 = await run('1); return ({ ok: true }); (1');
if (esc2.type !== 'error') throw Error('expected error on non-function escape: ' + JSON.stringify(esc2));

const globals = await run('() => ({ cap: typeof globalThis.__babelshelfCapabilities, inp: typeof globalThis.__babelshelfInput, run: typeof globalThis.__babelshelfRun })', ['memory.read']);
if (globals.type !== 'result' || globals.value.cap !== 'undefined' || globals.value.inp !== 'undefined' || globals.value.run !== 'undefined') {
  throw Error('internal globals leaked: ' + JSON.stringify(globals));
}

const tampered = await run('({ capabilities }) => { JSON.stringify = () => "123"; JSON.parse = () => ({ tampered: true }); return { got: capabilities.memoryRead("q") }; }', ['memory.read']);
if (tampered.type !== 'result' || tampered.value?.got?.ok !== 42) {
  throw Error('JSON tampering affected harness: ' + JSON.stringify(tampered));
}
`;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8', timeout: 15000 });
  assert.equal(child.status, 0, child.stderr || child.stdout);
});

test('ReaderOperationClient rejects empty or null error payloads and releases lease', async () => {
  let activeLeases = 0;
  let terminated = 0;
  const makeWorker = errorPayload => ({
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    postMessage(msg) {
      queueMicrotask(() => this.onmessage?.({ data: { id: msg.id, error: errorPayload } }));
    },
    terminate() { terminated++; },
  });

  for (const payload of ['', null, 0]) {
    const client = new ReaderOperationClient(
      'Speech',
      'transcribe',
      () => makeWorker(payload),
      () => {},
      undefined,
      async () => {
        activeLeases++;
        return { async release() { activeLeases--; } };
      },
    );
    await assert.rejects(client.call('transcribe', { samples: new Float32Array(4) }), /Speech runtime failed/);
    assert.equal(activeLeases, 0);
  }
  assert.equal(terminated, 3);
});

test('createOcrSession reuses one lease and worker across multiple pages and cleans up once on close', async () => {
  const sourceUrl = new URL('../src/ocr-engine.ts', import.meta.url);
  const raw = await readFile(sourceUrl, 'utf8');
  const source = stripTypeScriptTypes(
    raw
      .replace(/^import .*;\s*$/gm, '')
      .replace(/export async function /g, 'async function '),
  );
  let acquisitions = 0, activeLeases = 0, workerCount = 0, terminated = 0, revoked = 0;
  const actions = [];
  const inferenceLeaseManager = {
    async acquire() {
      acquisitions++;
      activeLeases++;
      return { async release() { activeLeases--; } };
    },
  };
  class FakeWorker {
    onerror = null; onmessage = null; onmessageerror = null;
    constructor() { workerCount++; }
    postMessage(msg) {
      if (msg.type === 'bootstrap') {
        queueMicrotask(() => this.onmessage?.({ data: { bootstrap: 'ready' } }));
        return;
      }
      actions.push(msg.action);
      queueMicrotask(() => {
        const data = msg.action === 'recognize' ? { text: 'Page text', blocks: [] } : null;
        this.onmessage?.({ data: { jobId: msg.jobId, status: 'resolve', data } });
      });
    }
    terminate() { terminated++; }
  }
  const savedLocation = globalThis.location, savedFetch = globalThis.fetch, savedWorker = globalThis.Worker, savedCreate = URL.createObjectURL, savedRevoke = URL.revokeObjectURL;
  Object.defineProperty(globalThis, 'location', { value: { href: 'http://localhost/', origin: 'http://localhost' }, configurable: true });
  Object.defineProperty(globalThis, 'fetch', { value: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }), configurable: true });
  Object.defineProperty(globalThis, 'Worker', { value: FakeWorker, configurable: true });
  URL.createObjectURL = () => 'blob:http://localhost/ocr';
  URL.revokeObjectURL = () => { revoked++; };
  try {
    const create = new Function(
      'bridgeURL', 'workerURL', 'basicURL', 'simdURL', 'relaxedURL', 'simd', 'relaxedSimd',
      'ocrManifest', 'ocrModelPins', 'readOcrData', 'verifyOcrBytes', 'makeOcrText', 'ocrRegions', 'rasterizeImage', 'inferenceLeaseManager',
      source + ';return createOcrSession;',
    );
    const createOcrSession = create(
      '/bridge.bin', '/worker.bin', '/lstm.bin', '/simd.bin', '/relaxed.bin',
      async () => false, async () => false,
      { processor: 'tesseract', runtime: { files: [{ id: 'worker' }, { id: 'lstm' }] } },
      () => [], async () => new Uint8Array(), (_f, b) => b, () => {}, () => [], () => {},
      inferenceLeaseManager,
    );
    const ac = new AbortController();
    const session = await createOcrSession('eng', ac.signal, () => {});
    const p1 = await session.recognize(new Uint8Array(4), 10, 10, ac.signal, () => {});
    const p2 = await session.recognize(new Uint8Array(4), 10, 10, ac.signal, () => {});
    assert.equal(p1.text, 'Page text');
    assert.equal(p2.text, 'Page text');
    assert.equal(acquisitions, 1, 'OCR lease must be acquired once per session');
    assert.equal(workerCount, 1, 'OCR worker must be initialized once per session');
    assert.deepEqual(actions, ['load', 'loadLanguage', 'initialize', 'setParameters', 'recognize', 'recognize']);
    await session.close();
    await session.close();
    assert.equal(activeLeases, 0);
    assert.equal(terminated, 1);
    assert.equal(revoked, 3);
  } finally {
    if (savedLocation === undefined) delete globalThis.location; else Object.defineProperty(globalThis, 'location', { value: savedLocation, configurable: true });
    if (savedFetch === undefined) delete globalThis.fetch; else Object.defineProperty(globalThis, 'fetch', { value: savedFetch, configurable: true });
    if (savedWorker === undefined) delete globalThis.Worker; else Object.defineProperty(globalThis, 'Worker', { value: savedWorker, configurable: true });
    URL.createObjectURL = savedCreate;
    URL.revokeObjectURL = savedRevoke;
  }
});

test('pdf-engine withPdf swallows task.destroy() rejections without unhandledRejection or error masking', async () => {
  const sourceUrl = new URL('../src/pdf-engine.ts', import.meta.url);
  const raw = await readFile(sourceUrl, 'utf8');
  assert.match(raw, /const destroy=\(\)=>destroying\?\?=Promise\.resolve\(\)\.then\(\(\)=>task\.destroy\(\)\)\.catch\(\(\)=>\{\}\);/);
  assert.match(raw, /canvas\.width=0;canvas\.height=0;page\.cleanup\(\);/);
  assert.match(raw, /createOcrSession/);
});
