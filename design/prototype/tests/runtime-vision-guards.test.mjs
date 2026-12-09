import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const runtimeAssetsSource = fs.readFileSync(new URL('../src/use-product-runtime-assets.ts', import.meta.url), 'utf8');
const useVisionSource = fs.readFileSync(new URL('../src/useVision.ts', import.meta.url), 'utf8');

test('use-product-runtime-assets tracks activeAborts for both acquire and verify ensure() calls and aborts on invalidate()', () => {
 assert.match(runtimeAssetsSource, /const ensure=useCallback\([\s\S]*?activeAborts\.current\.set\(role,controller\)[\s\S]*?if\(acquire\)\{[\s\S]*?prepareProductRuntimeAssets\(role,\{signal:controller\.signal[\s\S]*?\}else\{[\s\S]*?verifyProductRuntimeAssets\(role,\{signal:controller\.signal/);
 assert.match(runtimeAssetsSource, /const invalidate=useCallback\([\s\S]*?activeAborts\.current\.clear\(\);\s*for\(const controller of controllers\)controller\.abort\(\);[\s\S]*?activeAborts\.current\.delete\(role\);controller\.abort\(\);/);
});

test('useVision routes describe through callAfterStatus with selection guard, preserves busy during custom import, and restores ready on aborted prepare', () => {
 assert.match(useVisionSource, /setBusy\(active\|\|Boolean\(importAbort\.current\)\)/);
 assert.match(useVisionSource, /callAfterStatus\('describe'/);
 assert.match(useVisionSource, /if\(!sameSelection\(snapshot\)\)throw Error\('Vision selection changed'\)/);
 assert.match(useVisionSource, /const wasReady=ready;[\s\S]*?isStoppedError\(error\)\)setReady\(wasReady\)/);
});
