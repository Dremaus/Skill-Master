import test from 'node:test';
import assert from 'node:assert/strict';
import { localToUtc, forwardFill } from './time-window.mjs';

test('DST-aware conversion around the spring change', () => {
  assert.equal(new Date(localToUtc('2026-03-28T09:00', 'Europe/Warsaw')).toISOString(), '2026-03-28T08:00:00.000Z');
  assert.equal(new Date(localToUtc('2026-03-29T09:00', 'Europe/Warsaw')).toISOString(), '2026-03-29T07:00:00.000Z');
  assert.equal(new Date(localToUtc('2026-07-01T00:00', 'UTC')).toISOString(), '2026-07-01T00:00:00.000Z');
  const winter = localToUtc('2026-03-29T01:00', 'Europe/Warsaw');
  const summer = localToUtc('2026-03-29T04:00', 'Europe/Warsaw');
  assert.equal((summer - winter) / 3600e3, 2);
});

test('forward fill carries the last state across gaps', () => {
  const t0 = Date.UTC(2026, 0, 1, 10);
  const grid = forwardFill([{ t: t0 + 60e3, value: 'on' }, { t: t0 + 240e3, value: 'off' }], t0, t0 + 300e3, 60e3);
  assert.deepEqual(grid.map((g) => g.value), [null, 'on', 'on', 'on', 'off', 'off']);
  assert.equal(grid[3].filledFromMs, 120e3);
});
