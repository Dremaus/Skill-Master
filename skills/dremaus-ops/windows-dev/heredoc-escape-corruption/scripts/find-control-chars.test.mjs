import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findControls, scanPaths } from './find-control-chars.mjs';

const ch = (n) => String.fromCharCode(n);

test('finds backspace and form feed from interpreted \\b and \\f', () => {
  const text = `const re = /${ch(8)}word${ch(8)}/;\nconst s = "a${ch(12)}b";\n`;
  const f = findControls(text);
  assert.deepEqual(f.map((x) => [x.line, x.name]), [[1, 'BS'], [1, 'BS'], [2, 'FF']]);
});

test('CRLF files are fine, stray CR in LF files is reported', () => {
  assert.deepEqual(findControls('a\r\nb\r\n'), []);
  assert.deepEqual(findControls('a\nb\r\nc\nd\n').map((x) => x.name), ['CR']);
  assert.deepEqual(findControls('tab\there\n'), []);
});

test('scans directories', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-'));
  fs.writeFileSync(path.join(d, 'ok.sh'), 'echo ok\n');
  fs.writeFileSync(path.join(d, 'bad.py'), `x = 1${ch(0)}\n`);
  const r = scanPaths([d]);
  assert.equal(r.length, 1);
  assert.equal(r[0].name, 'NUL');
});
