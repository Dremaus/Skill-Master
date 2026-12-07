import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isTarget, crlfLines, checkPaths } from './check-eol.mjs';

test('target detection', () => {
  for (const f of ['a.sh', 'x/Dockerfile', '.env', 'prod.env', 'site.conf', 'c.yml', 'Caddyfile', 'x/.env.local']) assert.ok(isTarget(f), f);
  for (const f of ['a.md', 'b.ts', 'c.ps1']) assert.ok(!isTarget(f), f);
});

test('crlfLines lists line numbers', () => {
  assert.deepEqual(crlfLines('a\r\nb\nc\r\n'), [1, 3]);
});

test('checkPaths reports and fixes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eol-'));
  fs.writeFileSync(path.join(dir, 'run.sh'), '#!/bin/sh\r\necho hi\r\n');
  fs.writeFileSync(path.join(dir, 'ok.sh'), 'echo ok\n');
  fs.writeFileSync(path.join(dir, 'readme.md'), 'x\r\n');
  assert.equal(checkPaths([dir]).length, 1);
  checkPaths([dir], { fix: true });
  assert.equal(fs.readFileSync(path.join(dir, 'run.sh'), 'utf8'), '#!/bin/sh\necho hi\n');
  assert.equal(checkPaths([dir]).length, 0);
});
