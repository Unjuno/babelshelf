import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { restoreAdditions } from '../src/backup-conflicts.ts';
import { createProductRuntimeSession } from '../src/product-runtime-session.ts';
import { makePendingNoteReview, validatePendingNoteReview } from '../src/pending-note-review.ts';

const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
};

function createReactRuntime() {
  const states = [];
  const refs = [];
  const effectSlots = [];
  const pendingEffects = [];
  let cursor = 0;

  return {
    hooks: {
      useState(initial) {
        const index = cursor++;
        if (!(index in states)) states[index] = initial;
        return [states[index], next => { states[index] = typeof next === 'function' ? next(states[index]) : next; }];
      },
      useRef(initial) {
        const index = cursor++;
        if (!(index in refs)) refs[index] = { current: initial };
        return refs[index];
      },
      useCallback(fn) {
        return fn;
      },
      useEffect(effect, deps) {
        const index = cursor++;
        const previous = effectSlots[index];
        if (previous && deps && deps.every((value, i) => Object.is(value, previous.deps?.[i]))) return;
        pendingEffects.push(() => {
          previous?.cleanup?.();
          const cleanup = effect();
          effectSlots[index] = { deps, cleanup };
        });
      },
    },
    render(fn, ...args) {
      cursor = 0;
      const result = fn(...args);
      while (pendingEffects.length) pendingEffects.shift()();
      return result;
    },
    unmount() {
      for (const slot of effectSlots) slot?.cleanup?.();
    },
  };
}

test('useBackupRestoreWorkflow ignores cancelFileSelection and handleAction while restore holds operationLock', async () => {
  const source = stripTypeScriptTypes(
    (await readFile(new URL('../src/use-backup-restore-workflow.ts', import.meta.url), 'utf8'))
      .replace(/^import .*;\s*$/gm, '')
      .replace('export function useBackupRestoreWorkflow', 'function useBackupRestoreWorkflow'),
  );
  const rt = createReactRuntime();
  const useBackupRestoreWorkflow = new Function('useCallback', 'useRef', 'useState', 'restoreAdditions', `${source};return useBackupRestoreWorkflow;`)(
    rt.hooks.useCallback,
    rt.hooks.useRef,
    rt.hooks.useState,
    restoreAdditions,
  );

  const restoreGate = deferred();
  const sheetEvents = [], messages = [];
  const review = {
    expected: 'v1',
    conflicts: [],
    newOnly: false,
    settingsRecovery: [],
  };
  const ports = {
    backup: async () => ({}),
    reviewBackup: async () => review,
    restore: async () => restoreGate.promise,
    restoreNote: async () => {},
    restoreSettings: async () => 0,
    settleWrites: async () => {},
    refreshStorage: async () => {},
    afterRestore: async () => {},
    hideKeyboard: () => {},
    setSheet: sheet => sheetEvents.push(sheet),
    clearSheetError: () => {},
    reportSheetError: error => assert.fail(error),
    toast: message => messages.push(message),
    dateStamp: () => '2026-12-08',
  };

  let api = rt.render(useBackupRestoreWorkflow, ports);
  await api.previewFile({ size: 10, text: async () => '{"ok":true}' }, true);
  api = rt.render(useBackupRestoreWorkflow, ports);
  assert.equal(api.review?.expected, 'v1');
  assert.deepEqual(sheetEvents, ['restore-backup']);

  api.handleAction('restore');
  api = rt.render(useBackupRestoreWorkflow, ports);
  assert.equal(api.busy, true);

  // While restore is in flight, cancelFileSelection and handleAction('cancel') must not clear lock, busy, or review.
  api.cancelFileSelection();
  api.handleAction('cancel');
  api.handleAction('review-settings');
  api = rt.render(useBackupRestoreWorkflow, ports);
  assert.equal(api.busy, true);
  assert.equal(api.review?.expected, 'v1');
  assert.equal(api.reviewingSettings, false);
  assert.deepEqual(sheetEvents, ['restore-backup']);

  restoreGate.resolve({ conflicts: [], added: { notes: 1, settings: 0, runs: 0 }, restored: true });
  await new Promise(resolve => setImmediate(resolve));
  api = rt.render(useBackupRestoreWorkflow, ports);
  assert.equal(api.busy, false);
  assert.equal(api.review, null);
  assert.deepEqual(sheetEvents, ['restore-backup', null]);
  assert.deepEqual(messages,['Restored · 1 record']);
});

test('useProductRuntimeAssets aborts superseded role acquire and cancels active acquires on unmount', async () => {
  const source = stripTypeScriptTypes(
    (await readFile(new URL('../src/use-product-runtime-assets.ts', import.meta.url), 'utf8'))
      .replace(/^import .*;\s*$/gm, '')
      .replace('export function useProductRuntimeAssets', 'function useProductRuntimeAssets'),
  );
  const rt = createReactRuntime();
  const signals = [];
  const gates = [];
  const savedNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    value: { serviceWorker: { controller: { state: 'activated' }, addEventListener() {}, removeEventListener() {} } },
    configurable: true,
  });

  try {
    const useProductRuntimeAssets = new Function(
      'useEffect',
      'useRef',
      'useState',
      'createProductRuntimeSession',
      `${source};return useProductRuntimeAssets;`,
    )(
      rt.hooks.useEffect,
      rt.hooks.useRef,
      rt.hooks.useState,
      publish => createProductRuntimeSession(publish, {
        async prepare(_role, opts) {
          signals.push(opts.signal);
          const gate = deferred();
          gates.push(gate);
          opts.signal.addEventListener('abort', () => gate.reject(Error('Stopped')));
          return gate.promise;
        },
      }),
    );

    const api = rt.render(useProductRuntimeAssets);
    const first = api.ensure('ocr', true);
    await Promise.resolve();
    const second = api.ensure('ocr', true);
    await Promise.resolve();

    assert.equal(signals.length, 2);
    assert.equal(signals[0].aborted, true);
    assert.equal(signals[1].aborted, false);
    await assert.rejects(first, /Stopped/);

    // Unmount must abort the active second acquisition as well.
    rt.unmount();
    assert.equal(signals[1].aborted, true);
    await assert.rejects(second, /Stopped/);
  } finally {
    if (savedNavigator === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, 'navigator', { value: savedNavigator, configurable: true });
  }
});

test('usePendingNoteReviewWorkflow cleans up timers on unmount, guards stale flushes, serializes replace, and flushes in waitForWrites', async () => {
  const source = stripTypeScriptTypes(
    (await readFile(new URL('../src/use-pending-note-review-workflow.ts', import.meta.url), 'utf8'))
      .replace(/^import .*;\s*$/gm, '')
      .replace('export function usePendingNoteReviewWorkflow', 'function usePendingNoteReviewWorkflow'),
  );
  const rt = createReactRuntime();
  const usePendingNoteReviewWorkflow = new Function(
    'useEffect',
    'useRef',
    'useState',
    'makePendingNoteReview',
    'validatePendingNoteReview',
    `${source};return usePendingNoteReviewWorkflow;`,
  )(rt.hooks.useEffect, rt.hooks.useRef, rt.hooks.useState, makePendingNoteReview, validatePendingNoteReview);

  const initial = makePendingNoteReview(
    { id: 'note-1', path: 'Notes/alpha.md', body: 'Initial body', kind: 'generated', sources: [] },
    'turn-1',
    '2026-12-08T00:00:00.000Z',
  );
  const replacement = makePendingNoteReview(
    { id: 'note-2', path: 'Notes/beta.md', body: 'Replaced body', kind: 'generated', sources: [] },
    'turn-2',
    '2026-12-08T00:01:00.000Z',
  );

  const updateCalls = [];
  const firstUpdateGate = deferred();
  const ports = {
    read: async () => initial,
    update: async (expected, next) => {
      updateCalls.push({ expected, next });
      if (updateCalls.length === 1) return firstUpdateGate.promise;
      return next;
    },
  };

  let api = rt.render(usePendingNoteReviewWorkflow, ports);
  api.adoptSaved(initial);
  api = rt.render(usePendingNoteReviewWorkflow, ports);
  assert.equal(api.currentReview()?.note.body, 'Initial body');

  // Start an in-flight flush, then call replace() concurrently.
  api.updateDraft({ body: 'Stale edit' });
  const staleFlush = api.flush();
  await Promise.resolve();
  assert.equal(updateCalls.length, 1);

  const replacePromise = api.replace(initial, replacement);
  // replace() must wait in writeQueue behind the in-flight flush.
  await Promise.resolve();
  assert.equal(updateCalls.length, 1);

  // Resolve the stale flush; it must NOT clobber state, and replace() should run next and win.
  firstUpdateGate.resolve(
    makePendingNoteReview({ id: 'note-1', path: 'Notes/alpha.md', body: 'Stale edit', kind: 'generated', sources: [] }, 'turn-1', '2026-12-08T00:00:00.000Z'),
  );
  await staleFlush;
  const replaced = await replacePromise;
  assert.equal(updateCalls.length, 2);
  assert.equal(replaced.note.body, 'Replaced body');
  assert.equal(api.currentReview()?.note.body, 'Replaced body');

  // waitForWrites() must flush a pending 300ms debounced draft immediately.
  api.updateDraft({ body: 'Debounced edit' });
  await api.waitForWrites();
  assert.equal(updateCalls.length, 3);
  assert.equal(api.currentReview()?.note.body, 'Debounced edit');

  // Unmounting with a pending debounced draft must cancel the timer so no extra update runs.
  api.updateDraft({ body: 'Should not flush after unmount' });
  rt.unmount();
  await new Promise(resolve => setTimeout(resolve, 350));
  assert.equal(updateCalls.length, 3);
});
