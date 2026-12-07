import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findReferences, connectSrc, originsInBundle, missingFromCsp } from './find-old-domain.mjs';

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'od-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'assets', 'app.js'), 'fetch("https://sync.old.example/api");const b="https://api.new.example/v1";');
  fs.writeFileSync(path.join(dir, 'index.html'), '<a href="https://new.example/">x</a>');
  return dir;
}

test('finds old-domain references with subdomains', () => {
  const refs = findReferences(site(), 'old.example');
  assert.equal(refs.length, 1);
  assert.deepEqual(refs[0].hosts, ['sync.old.example']);
});

test('parses connect-src and finds missing origins', () => {
  assert.deepEqual(connectSrc("default-src 'self'; connect-src 'self' https://api.new.example"), ["'self'", 'https://api.new.example']);
  assert.equal(connectSrc("default-src 'self'"), null);
  const dir = site();
  assert.deepEqual(originsInBundle(dir), ['https://api.new.example', 'https://sync.old.example']);
  assert.deepEqual(missingFromCsp(originsInBundle(dir), "connect-src 'self' https://api.new.example"), ['https://sync.old.example']);
  assert.deepEqual(missingFromCsp(['https://a.new.example'], 'connect-src https://*.new.example'), []);
});
