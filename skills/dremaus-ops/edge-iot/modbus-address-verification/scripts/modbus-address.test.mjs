import test from 'node:test';
import assert from 'node:assert/strict';
import { fromReference, toReference } from './modbus-address.mjs';

test('reference to protocol address', () => {
  assert.deepEqual(fromReference('40001'), { fc: 3, table: 'holding register', writeFc: 6, address: 0 });
  assert.equal(fromReference('00513').address, 512);
  assert.equal(fromReference('00513').fc, 1);
  assert.equal(fromReference('30010').fc, 4);
  assert.equal(fromReference('465536').address, 65535);
  assert.throws(() => fromReference('40000'));
  assert.throws(() => fromReference('2001'));
});

test('round trip', () => {
  assert.deepEqual(toReference(3, 0), { five: '40001', six: '400001' });
  assert.equal(toReference(4, 20000).five, null);
  for (const ref of ['40100', '30001', '10050', '00001']) {
    const r = fromReference(ref);
    assert.equal(toReference(r.fc, r.address).five, ref);
  }
});
