#!/usr/bin/env node
// Read-only query against a live SQLite database without touching it:
// copies <db>, <db>-wal and <db>-shm to a temp folder, runs one SELECT on
// the private copy and prints JSON rows. The temp copy is removed.
// Usage: node ro-query.mjs <db> "SELECT ..."
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

export function assertReadOnlySql(sql) {
  const s = sql.replace(/^\s*--.*$/gm, '').trim();
  if (!/^(select|with|pragma\s+table_info|explain)\b/i.test(s)) throw new Error('only SELECT/WITH/PRAGMA table_info queries are allowed');
  if (/;\s*\S/.test(s)) throw new Error('only one statement is allowed');
}

export function snapshotQuery(dbPath, sql, params = []) {
  assertReadOnlySql(sql);
  if (!fs.existsSync(dbPath)) throw new Error(`database not found: ${dbPath}`);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ro-query-'));
  const copy = path.join(dir, path.basename(dbPath));
  try {
    fs.copyFileSync(dbPath, copy);
    for (const ext of ['-wal', '-shm']) if (fs.existsSync(dbPath + ext)) fs.copyFileSync(dbPath + ext, copy + ext);
    // The copy is private, so SQLite may replay the WAL into it; the original is never opened.
    const db = new DatabaseSync(copy);
    try {
      return db.prepare(sql).all(...params);
    } finally {
      db.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [dbPath, sql] = process.argv.slice(2);
  if (!dbPath || !sql) { console.error('usage: ro-query.mjs <db> "SELECT ..."'); process.exit(2); }
  try {
    console.log(JSON.stringify(snapshotQuery(dbPath, sql), (k, v) => (typeof v === 'bigint' ? Number(v) : v), 2));
  } catch (e) {
    console.error(`ro-query: ${e.message}`);
    process.exit(1);
  }
}
