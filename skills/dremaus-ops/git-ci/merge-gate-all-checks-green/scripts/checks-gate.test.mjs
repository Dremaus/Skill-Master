import test from 'node:test';
import assert from 'node:assert/strict';
import { gate } from './checks-gate.mjs';

test('passes when all required checks pass', () => {
  const r = gate([{ name: 'Lint', bucket: 'pass' }, { name: 'Tests', state: 'SUCCESS' }], ['Lint', 'Tests']);
  assert.equal(r.pass, true);
});

test('blocks on missing, pending, failing and empty', () => {
  assert.equal(gate([{ name: 'Lint', bucket: 'pass' }], ['Lint', 'Build']).pass, false);
  assert.equal(gate([{ name: 'Lint', bucket: 'pending' }]).pass, false);
  assert.equal(gate([{ name: 'Lint', bucket: 'fail' }]).pass, false);
  assert.equal(gate([{ name: 'Lint', bucket: 'cancel' }]).pass, false);
  const empty = gate([]);
  assert.equal(empty.pass, false);
  assert.match(empty.reasons[0], /absent/);
});
