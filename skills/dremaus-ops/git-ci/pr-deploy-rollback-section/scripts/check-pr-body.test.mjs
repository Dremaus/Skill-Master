import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBody } from './check-pr-body.mjs';

test('accepts complete English and Polish bodies', () => {
  assert.deepEqual(checkBody('## Summary\nx\n## Deploy\nCI on merge\n## Verify\ncurl returns 200\n## Rollback\ngit revert and restart\n'), []);
  assert.deepEqual(checkBody('## Wdrożenie\nskrypt\n## Weryfikacja\nsmoke\n## Wycofanie\nrollback.sh\n'), []);
});

test('reports missing and placeholder-only sections', () => {
  const p = checkBody('## Deploy\nTBD\n## Verify\n- run tests\n');
  assert.ok(p.includes('empty section: deploy'));
  assert.ok(p.includes('missing section: rollback'));
  assert.ok(!p.some((x) => x.includes('verify')));
});
