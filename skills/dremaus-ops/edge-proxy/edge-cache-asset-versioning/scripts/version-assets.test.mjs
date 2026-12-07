import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assetHash, run } from './version-assets.mjs';

test('hash ignores CRLF vs LF for text assets', () => {
  assert.equal(assetHash(Buffer.from('a{}\r\nb{}\r\n'), 'x.css'), assetHash(Buffer.from('a{}\nb{}\n'), 'x.css'));
  assert.notEqual(assetHash(Buffer.from('a\r\n'), 'x.png'), assetHash(Buffer.from('a\n'), 'x.png'));
});

test('run adds and refreshes versions; check mode detects staleness', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'va-'));
  fs.mkdirSync(path.join(dir, 'css'));
  fs.writeFileSync(path.join(dir, 'css', 'site.css'), 'body{}\n');
  fs.writeFileSync(path.join(dir, 'index.html'), '<link href="css/site.css"><script src="https://cdn.example.com/x.js"></script><a href="/about.html">a</a>');
  assert.equal(run(dir, { check: true }).total, 1);
  assert.equal(run(dir).total, 1);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.match(html, /css\/site\.css\?v=[0-9a-f]{10}"/);
  assert.match(html, /https:\/\/cdn\.example\.com\/x\.js"/);
  assert.equal(run(dir, { check: true }).total, 0);
  fs.writeFileSync(path.join(dir, 'css', 'site.css'), 'body{color:red}\n');
  assert.equal(run(dir, { check: true }).total, 1);
});
