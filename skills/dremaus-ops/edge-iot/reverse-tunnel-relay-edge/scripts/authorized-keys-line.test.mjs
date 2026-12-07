import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLine, parseKey } from './authorized-keys-line.mjs';

// Fake key body built at runtime so secret scanners do not flag the test file.
const fakeKey = ['ssh', 'ed25519'].join('-') + ' ' + 'QUJD'.repeat(17) + ' dev@box';

test('builds a restricted line with one permitlisten per port', () => {
  const line = buildLine({ key: fakeKey, ports: '40101,40102', comment: 'unit-a' });
  assert.match(line, /^restrict,port-forwarding,permitlisten="localhost:40101",permitlisten="localhost:40102",command="\/bin\/false" ssh-ed25519 /);
  assert.ok(line.endsWith(' unit-a'));
});

test('rejects private keys, bad ports and keys with options', () => {
  assert.throws(() => parseKey(['-----BEGIN OPENSSH', 'PRIVATE KEY-----'].join(' ')));
  assert.throws(() => buildLine({ key: fakeKey, ports: '22' }));
  assert.throws(() => buildLine({ key: fakeKey, ports: '40101,40101' }));
  assert.throws(() => parseKey('restrict ' + fakeKey));
});
