#!/usr/bin/env node
// Row-count guard for SQLite.
//   snapshot <db> <table>...      -> JSON {table: count} (opens the db read-only)
//   compare <before.json> <after.json> [--allow-decrease t1,t2]  -> exit 1 if a count dropped
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

export async function snapshot(dbFile, tables) {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(dbFile, { readOnly: true });
  try {
    const out = {};
    for (const t of tables) {
      if (!IDENT.test(t)) throw new Error(`invalid table name: ${t}`);
      out[t] = Number(db.prepare(`SELECT count(*) AS n FROM "${t}"`).get().n);
    }
    return out;
  } finally {
    db.close();
  }
}

export function compare(before, after, { allowDecrease = [] } = {}) {
  const rows = [];
  let ok = true;
  for (const table of Object.keys(before)) {
    const b = before[table];
    const a = after[table];
    let status = 'ok';
    if (a === undefined) status = 'missing';
    else if (a < b && !allowDecrease.includes(table)) status = 'DECREASED';
    else if (a < b) status = 'decrease-allowed';
    if (status === 'missing' || status === 'DECREASED') ok = false;
    rows.push({ table, before: b, after: a, status });
  }
  return { ok, rows };
}

async function main(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === 'snapshot' && rest.length >= 2) {
    console.log(JSON.stringify(await snapshot(rest[0], rest.slice(1)), null, 2));
    return 0;
  }
  if (cmd === 'compare' && rest.length >= 2) {
    const i = rest.indexOf('--allow-decrease');
    const allowDecrease = i >= 0 ? String(rest[i + 1] ?? '').split(',').filter(Boolean) : [];
    const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
    const res = compare(read(rest[0]), read(rest[1]), { allowDecrease });
    for (const r of res.rows) console.log(`${r.table}\t${r.before}|${r.after}\t${r.status}`);
    console.log(res.ok ? 'count guard: OK' : 'count guard: FAILED');
    return res.ok ? 0 : 1;
  }
  console.error('usage: count-guard.mjs snapshot <db> <table>... | compare <before.json> <after.json> [--allow-decrease a,b]');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(e.message); process.exit(2); });
}
