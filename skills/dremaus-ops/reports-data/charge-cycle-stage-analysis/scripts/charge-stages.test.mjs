import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, analyse } from './charge-stages.mjs';

const opts = { absorption: 28.4, float: 27.6, tol: 0.2, lowCurrent: 2, maxBulkH: 1 };
const h = (n) => Date.UTC(2026, 0, 1, n);

test('labels discharge, bulk, absorption and float with durations', () => {
  const csv = ['time,voltage,current',
    `${h(0)},25.0,-10`, `${h(1)},26.5,30`, `${h(2)},27.5,25`, `${h(3)},28.4,10`, `${h(4)},28.4,4`, `${h(5)},27.6,1`, `${h(6)},27.6,0.5`].join('\n');
  const r = analyse(parseCsv(csv), opts);
  assert.deepEqual(r.segments.map((s) => s.stage), ['discharge', 'bulk', 'absorption', 'float']);
  assert.equal(r.totals.bulk, 2 * 3600e3);
  assert.equal(r.warnings.length, 1);
});

test('accepts ISO times and semicolons', () => {
  const s = parseCsv('timestamp;voltage;current\n2026-01-01T00:00:00Z;27.6;0.5\n');
  assert.equal(s[0].t, Date.UTC(2026, 0, 1));
});
