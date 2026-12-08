import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { snapshotQuery, assertReadOnlySql } from './ro-query.mjs';

test('rejects writes and multiple statements', () => {
  assert.throws(() => assertReadOnlySql('DELETE FROM t'));
  assert.throws(() => assertReadOnlySql('SELECT 1; DROP TABLE t'));
  assert.doesNotThrow(() => assertReadOnlySql('WITH x AS (SELECT 1) SELECT * FROM x'));
});

test('reads uncheckpointed WAL rows from a copy and leaves the original untouched', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'roq-'));
  const file = path.join(dir, 'live.db');
  const live = new DatabaseSync(file);
  live.exec('PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0; CREATE TABLE msg(id INTEGER PRIMARY KEY, status TEXT);');
  live.exec("INSERT INTO msg(status) VALUES ('done'),('running'),('running')");
  const before = fs.statSync(file).size;
  const rows = snapshotQuery(file, 'SELECT status, count(*) AS n FROM msg GROUP BY status ORDER BY status');
  assert.deepEqual(rows.map((r) => [r.status, Number(r.n)]), [['done', 1], ['running', 2]]);
  assert.equal(fs.statSync(file).size, before);
  live.close();
});
