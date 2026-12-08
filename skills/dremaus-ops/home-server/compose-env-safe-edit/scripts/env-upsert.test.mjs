import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lintEnv, upsert } from './env-upsert.mjs';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'env-upsert.mjs');

test('lint finds duplicates, missing newline, CRLF and malformed lines', () => {
  const p = lintEnv('A=1\nB=2\nA=3\nnot a line\nC=1');
  const kinds = p.map((x) => x.problem);
  assert.ok(kinds.includes('missing final newline'));
  assert.ok(kinds.some((k) => k.startsWith('duplicate key A')));
  assert.ok(kinds.includes('not a KEY=VALUE line'));
  assert.ok(lintEnv('A=1\r\n').some((x) => x.problem === 'CRLF line endings'));
  assert.ok(lintEnv('A=1B_TOKEN=2\n').some((x) => x.problem.includes('two assignments')));
  assert.deepEqual(lintEnv('# c\nA=1\n\nB="x y"\n'), []);
});

test('upsert replaces, appends with newline guard and keeps CRLF style', () => {
  assert.equal(upsert('A=1\nB=2', 'C', 'x'), 'A=1\nB=2\nC=x\n');
  assert.equal(upsert('A=1\nB=2\n', 'A', 'z'), 'A=z\nB=2\n');
  assert.equal(upsert('A=1\r\nB=2\r\n', 'B', 'q'), 'A=1\r\nB=q\r\n');
  assert.equal(upsert('', 'A', '1'), 'A=1\n');
  assert.throws(() => upsert('', 'bad key', '1'));
  assert.throws(() => upsert('', 'A', 'two\nlines'));
});

test('CLI set reads value from ENV_VALUE and never prints it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'env-'));
  const file = path.join(dir, '.env');
  fs.writeFileSync(file, 'A=1');
  const r = spawnSync(process.execPath, [script, 'set', file, 'SECRET_KEY'], { env: { ...process.env, ENV_VALUE: 'Zq9-not-real' }, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.ok(!r.stdout.includes('Zq9-not-real'));
  assert.equal(fs.readFileSync(file, 'utf8'), 'A=1\nSECRET_KEY=Zq9-not-real\n');
  const missing = spawnSync(process.execPath, [script, 'set', file, 'X'], { env: { ...process.env, ENV_VALUE: undefined }, encoding: 'utf8' });
  assert.equal(missing.status, 2);
});
