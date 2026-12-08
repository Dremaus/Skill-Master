import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { snapshot, compare } from './count-guard.mjs';

test('snapshot counts rows read-only', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-'));
  const file = path.join(dir, 'app.db');
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE leads(id INTEGER); CREATE TABLE campaigns(id INTEGER); INSERT INTO leads VALUES (1),(2),(3); INSERT INTO campaigns VALUES (1);');
  db.close();
  assert.deepEqual(await snapshot(file, ['leads', 'campaigns']), { leads: 3, campaigns: 1 });
  await assert.rejects(snapshot(file, ['leads; DROP TABLE x']), /invalid table/);
});

test('compare fails on decrease and missing tables', () => {
  assert.equal(compare({ a: 5, b: 2 }, { a: 6, b: 2 }).ok, true);
  const r = compare({ a: 5, b: 2 }, { a: 4, b: 2 });
  assert.equal(r.ok, false);
  assert.equal(r.rows[0].status, 'DECREASED');
  assert.equal(compare({ a: 5 }, {}).ok, false);
  assert.equal(compare({ a: 5 }, { a: 1 }, { allowDecrease: ['a'] }).ok, true);
});
