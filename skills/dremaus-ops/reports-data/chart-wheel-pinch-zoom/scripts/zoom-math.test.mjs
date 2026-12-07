import test from 'node:test';
import assert from 'node:assert/strict';
import { zoomAt, pan, clamp, wheelFactor } from './zoom-math.mjs';

test('anchor keeps its relative position', () => {
  const [lo, hi] = zoomAt([0, 100], 25, 2);
  assert.deepEqual([lo, hi], [12.5, 62.5]);
  assert.equal((25 - lo) / (hi - lo), 0.25);
});

test('limits and minimum span are enforced', () => {
  assert.deepEqual(zoomAt([0, 100], 50, 0.1, { min: 0, max: 100 }), [0, 100]);
  const z = zoomAt([0, 10], 5, 1000, { minSpan: 1 });
  assert.ok(Math.abs(z[1] - z[0] - 1) < 1e-9);
  assert.deepEqual(pan([10, 20], -15, { min: 0, max: 100 }), [0, 10]);
  assert.deepEqual(clamp([95, 105], { min: 0, max: 100 }), [90, 100]);
});

test('wheel up zooms in', () => {
  assert.ok(wheelFactor(-100) > 1);
  assert.ok(wheelFactor(100) < 1);
});
