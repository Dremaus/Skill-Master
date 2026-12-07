---
name: sqlite-row-count-guard
description: "Protect a production SQLite database during migrations, deploys and updates: take a consistent backup, record row counts of key tables, run the change, and fail if counts drop. Use when \"migrating the database\", \"deploying a new version that touches data\", running a schema change on an app with SQLite, or when asked to prove no data was lost. Includes a snapshot/compare script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Backup and row-count guard for SQLite changes

Numbers before, numbers after, and a backup you have restored at least once.

## When to use

- Any deploy, migration or cleanup that can touch a SQLite file in production.
- An updater needs a data-loss gate.

## Procedure

1. Stop writers or use the online backup API: `sqlite3 app.db ".backup /backups/app-<ts>.db"` (do not `cp` a live WAL database without its -wal file).
2. Snapshot counts: `node scripts/count-guard.mjs snapshot app.db leads campaigns > before.json`.
3. Run the change.
4. Snapshot again and compare: `node scripts/count-guard.mjs compare before.json after.json` (exits 1 if any table shrank; `--allow-growth` is default).
5. Report the counts in the PR or deploy note as `before|after` per table.
6. If a test migration ran against the wrong file, restore from backup and redo it on a clean copy.

## Scripts

- `scripts/count-guard.mjs`: snapshot row counts of named tables (read-only) and compare two snapshots; exit 1 on any decrease.

## Pitfalls

- Running a migration check against the real file instead of a copy.
- Comparing counts of a table the change intentionally prunes: list expected decreases explicitly.
- Backups that were never restored are hopes, not backups.

## Verification

- `compare` exits 0 and prints per-table counts.
- The backup opens and `PRAGMA integrity_check` returns ok.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. Counts of leads and campaigns were checked before and after every server change.
