import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = readFileSync(new URL('../src/Prototype.tsx', import.meta.url), 'utf8');
const view = readFileSync(new URL('../src/TurnActivitySheet.tsx', import.meta.url), 'utf8');

test('turn activity details stay in their focused presentation owner', () => {
  assert.match(root, /import \{TurnActivitySheet\} from '\.\/TurnActivitySheet'/);
  assert.match(root, /sheet==='activity'\?<TurnActivitySheet/);
  assert.doesNotMatch(root, /className="activity-technical-details"/);
  assert.match(view, /className="activity-entry"/);
  assert.match(view, /className="activity-technical-details"/);
});
