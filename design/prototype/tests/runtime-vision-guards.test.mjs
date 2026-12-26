import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const useVisionSource = fs.readFileSync(new URL('../src/useVision.ts', import.meta.url), 'utf8');

test('useVision routes describe through callAfterStatus with selection guard, preserves busy during custom import, and restores ready on aborted prepare', () => {
 assert.match(useVisionSource, /setBusy\(active\|\|Boolean\(importAbort\.current\)\)/);
 assert.match(useVisionSource, /callAfterStatus\('describe'/);
 assert.match(useVisionSource, /if\(!sameSelection\(snapshot\)\)throw Error\('Vision selection changed'\)/);
 assert.match(useVisionSource, /const wasReady=ready;[\s\S]*?isStoppedError\(error\)\)setReady\(wasReady\)/);
});
