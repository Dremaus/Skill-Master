import test from 'node:test';
import assert from 'node:assert/strict';
import { freshness } from './freshness.mjs';

const now = Date.parse('2026-01-01T12:00:00Z');

test('a point receiving only bad-quality samples is stale', () => {
  const { rows, devices } = freshness([
    { device: 'u1', point: 'temp', critical: true, samples: [{ t: '2026-01-01T11:00:00Z', q: 'good' }, { t: '2026-01-01T11:59:30Z', q: 'bad' }] },
    { device: 'u1', point: 'flow', samples: [{ t: '2026-01-01T11:58:00Z', q: 'good' }] },
    { device: 'u1', point: 'power', lastGood: null, lastReceived: null }
  ], { maxAgeSec: 300, now });
  const temp = rows.find((r) => r.point === 'temp');
  assert.equal(temp.stale, true);
  assert.equal(temp.receivingButBad, true);
  assert.equal(rows.find((r) => r.point === 'flow').stale, false);
  assert.equal(rows.find((r) => r.point === 'power').ageSec, Infinity);
  assert.equal(devices.u1.stale, 2);
  assert.equal(devices.u1.criticalStaleShare, 1);
});
