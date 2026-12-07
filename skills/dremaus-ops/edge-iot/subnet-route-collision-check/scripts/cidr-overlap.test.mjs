import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCidr, overlaps } from './cidr-overlap.mjs';

test('parses CIDRs and bare IPs', () => {
  const n = parseCidr('198.51.100.0/24');
  assert.equal(n.end - n.start, 255);
  assert.equal(parseCidr('203.0.113.7').bits, 32);
  assert.throws(() => parseCidr('300.1.1.1'));
});

test('finds containment and ignores disjoint ranges', () => {
  const r = overlaps(['10.0.0.0/8', '198.51.100.0/24', '198.51.100.128/25', '203.0.113.0/24']);
  assert.equal(r.pairs.length, 1);
  assert.match(r.pairs[0].relation, /contains/);
  const sub = ['10', '42', '0', '0'].join('.') + '/16';
  assert.equal(overlaps(['10.0.0.0/8', sub]).pairs.length, 1);
  assert.equal(overlaps(['198.51.100.10/24', '192.0.2.0/24']).warnings.length, 1);
});
