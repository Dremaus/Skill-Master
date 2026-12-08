import test from 'node:test';
import assert from 'node:assert/strict';
import { extractRefs, expandList } from './extract-refs.mjs';

const keys = (t) => extractRefs(t).map((r) => r.key);

test('full chain', () => {
  assert.deepEqual(keys('zgodnie z art. 10 ust. 2 pkt 3 lit. a ustawy'), ['art:10/ust:2/pkt:3/lit:a']);
});

test('lists and ranges', () => {
  assert.deepEqual(keys('art. 5-7 oraz art. 12a'), ['art:5', 'art:6', 'art:7', 'art:12a']);
  assert.deepEqual(keys('art. 15 ust. 1 i 2'), ['art:15/ust:1', 'art:15/ust:2']);
  assert.deepEqual(expandList('a-c', true), ['a', 'b', 'c']);
});

test('paragraph sign and relative references', () => {
  assert.deepEqual(keys('§ 3 ust. 1'), ['par:3/ust:1']);
  assert.deepEqual(keys('o którym mowa w ust. 4 pkt 2'), ['ust:4/pkt:2']);
  assert.deepEqual(keys('kwota 1500 zł, wersja 2'), []);
});
