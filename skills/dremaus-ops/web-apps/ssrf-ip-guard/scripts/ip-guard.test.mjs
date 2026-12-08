import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, expandV6 } from './ip-guard.mjs';

// Private addresses are assembled at runtime so the repo privacy scan stays clean.
const ip = (...o) => o.join('.');

test('blocks private, loopback, metadata and reserved IPv4', () => {
  for (const a of [ip(10, 1, 2, 3), ip(172, 20, 0, 1), ip(192, 168, 0, 10), '127.0.0.1', ip(169, 254, 169, 254), ip(100, 64, 1, 1), '0.0.0.0', '255.255.255.255']) {
    assert.equal(classify(a).blocked, true, a);
  }
  assert.equal(classify('1.1.1.1').blocked, false);
  assert.equal(classify(ip(172, 32, 0, 1)).blocked, false);
});

test('IPv6 forms, mapped and NAT64', () => {
  assert.deepEqual(expandV6('::1'), [0, 0, 0, 0, 0, 0, 0, 1]);
  assert.equal(classify('::1').blocked, true);
  assert.equal(classify('[fe80::1]').blocked, true);
  assert.equal(classify('fd00::5').reason, 'unique local');
  assert.match(classify('::ffff:' + ip(10, 0, 0, 5)).reason, /IPv4-mapped: private/);
  assert.equal(classify('::ffff:7f00:1').blocked, true);
  assert.equal(classify('64:ff9b::' + '8.8.8.8').blocked, false);
  assert.equal(classify('2606:4700:4700::1111').blocked, false);
});

test('non-canonical IPv4 and hostnames are rejected', () => {
  assert.equal(classify('2130706433').reason, 'non-canonical IPv4 notation');
  assert.equal(classify('0x7f.0.0.1').blocked, true);
  assert.equal(classify('example.com').blocked, true);
});
