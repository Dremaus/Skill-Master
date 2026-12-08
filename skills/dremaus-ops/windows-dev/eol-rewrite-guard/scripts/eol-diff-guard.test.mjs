import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { compare, eolStyle, guard } from './eol-diff-guard.mjs';

test('compare classifies buffers', () => {
  const lf = Buffer.from('a\nb\n');
  assert.equal(eolStyle(lf), 'lf');
  assert.equal(compare(lf, Buffer.from('a\r\nb\r\n')).kind, 'EOL-ONLY');
  assert.equal(compare(lf, Buffer.from('a\r\nc\r\n')).kind, 'EOL-STYLE');
  assert.equal(compare(lf, Buffer.from('a\nc\n')), null);
});

test('guard finds pure EOL rewrites in a repo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eol-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@users.noreply.github.com', ...args], { cwd: dir, encoding: 'utf8' });
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'one\ntwo\n');
  fs.writeFileSync(path.join(dir, 'b.txt'), 'one\ntwo\n');
  git('add', '.');
  git('commit', '-q', '-m', 'base');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'one\r\ntwo\r\n');
  fs.writeFileSync(path.join(dir, 'b.txt'), 'one\ntwo\nthree\n');
  const r = guard('HEAD', dir);
  assert.deepEqual(r.map((x) => [x.file, x.kind]), [['a.txt', 'EOL-ONLY']]);
});
