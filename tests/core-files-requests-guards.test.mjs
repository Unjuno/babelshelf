import test from 'node:test';
import assert from 'node:assert/strict';
import { createNote, searchNotes } from '../dist/core.js';
import { defaultPath } from '../dist/files.js';
import { localRequest } from '../dist/requests.js';

test('searchNotes computes positive BM25 scores when queries contain duplicate words or shared Japanese bigrams', () => {
  const noteA = createNote({ title: '設定メモ', body: '初期設定と詳細設定の手順をまとめた記録。' });
  const noteB = createNote({ title: '買い物リスト', body: '牛乳とパンを買う。' });

  const jpHits = searchNotes([noteA, noteB], '初期設定 詳細設定', 5);
  assert.equal(jpHits.length, 1);
  assert.equal(jpHits[0].noteId, noteA.id);
  assert.ok(jpHits[0].score > 0, `expected positive score, got ${jpHits[0].score}`);

  const dupHits = searchNotes([noteA, noteB], '設定 設定', 5);
  assert.equal(dupHits.length, 1);
  assert.equal(dupHits[0].noteId, noteA.id);
  assert.ok(dupHits[0].score > 0, `expected positive score, got ${dupHits[0].score}`);
});

test('defaultPath sanitizes DEL (0x7f) and Windows reserved device prefixes so createNote succeeds', () => {
  for (const title of ['con.notes', 'nul.txt', 'com1.log', 'PRN.draft', 'hello\x7fworld']) {
    const path = defaultPath(title, 'abc123');
    assert.ok(path.startsWith('inbox/'), path);
    assert.ok(path.endsWith('-abc123.md'), path);
    const note = createNote({ title, body: 'content' });
    assert.ok(note.id);
  }
});

test('localRequest preserves time and URL colons in captures and rejects whitespace-only queries', () => {
  assert.deepEqual(localRequest('Remember call Bob at 10:00'), {
    action: 'capture',
    body: 'call Bob at 10:00',
  });
  assert.deepEqual(localRequest('Note https://example.com/report'), {
    action: 'capture',
    body: 'https://example.com/report',
  });
  assert.deepEqual(localRequest('Save a note about 14:30 meeting'), {
    action: 'capture',
    body: 'about 14:30 meeting',
  });
  // Explicit labeled captures with whitespace after colon still strip the label.
  assert.deepEqual(localRequest('Save a note for work: call Bob at 10:00'), {
    action: 'capture',
    body: 'call Bob at 10:00',
  });
  assert.deepEqual(localRequest('Please remember this: buy milk'), {
    action: 'capture',
    body: 'buy milk',
  });
  // Direct English command colons work symmetrically with Japanese commands.
  assert.deepEqual(localRequest('search:quarterly report'), {
    action: 'search',
    query: 'quarterly report',
  });
  // Whitespace-only queries return null.
  assert.equal(localRequest('answer:   '), null);
  assert.equal(localRequest('search:   '), null);
});
