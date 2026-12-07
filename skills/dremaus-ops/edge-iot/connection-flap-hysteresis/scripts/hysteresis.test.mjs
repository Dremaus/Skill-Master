import test from 'node:test';
import assert from 'node:assert/strict';
import { createHysteresis } from './hysteresis.mjs';

test('single failures only degrade, sustained failures go offline', () => {
  const h = createHysteresis({ downAfter: 3, upAfter: 2, minHoldMs: 0 });
  assert.equal(h.update(false, 1).state, 'degraded');
  assert.equal(h.update(true, 2).state, 'degraded');
  assert.equal(h.update(true, 3).state, 'online');
  h.update(false, 4); h.update(false, 5);
  assert.equal(h.update(false, 6).state, 'offline');
});

test('minimum hold suppresses flapping', () => {
  const h = createHysteresis({ downAfter: 1, upAfter: 1, minHoldMs: 30000 });
  assert.equal(h.update(false, 0).state, 'offline');
  const r = h.update(true, 1000);
  assert.equal(r.state, 'offline');
  assert.equal(r.reason, 'hold');
  assert.equal(h.update(true, 31000).state, 'online');
});
