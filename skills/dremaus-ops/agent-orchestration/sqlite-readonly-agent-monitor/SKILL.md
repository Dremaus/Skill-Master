---
name: sqlite-readonly-agent-monitor
description: "Watch the progress of a local agent application (sessions, messages, status) by reading its SQLite database strictly read-only from a snapshot copy, so the running app is never locked or modified. Use when orchestrating agents overnight, \"check what the OpenCode agents are doing\", reading another app's .db safely, or when sqlite says \"database is locked\". Includes a snapshot-query script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Monitoring an agent tool through its SQLite database read-only

Copy the database with its WAL files, open the copy read-only, and query; never open the live file for writing.

## When to use

- You need status from an app that stores state in SQLite and you must not interfere.
- Direct reads fail with lock errors.

## Procedure

1. Locate the database and its `-wal`/`-shm` files; do not modify or delete them.
2. Snapshot: `node scripts/ro-query.mjs <db> "SELECT ..."` copies db, -wal and -shm to a temp folder, opens the copy read-only, runs the query and prints JSON.
3. Discover the schema on the copy first (`SELECT name, sql FROM sqlite_master`), then write narrow queries (latest rows per session, counts by status).
4. Poll at a modest interval (minutes, not seconds) and diff results to detect stalls (no new rows for N minutes).
5. Report only what you need; message content may contain secrets or personal data, so summarize rather than dump.

## Scripts

- `scripts/ro-query.mjs`: copies a SQLite database plus WAL/SHM to a temp dir, opens it read-only and prints query results as JSON.

## Pitfalls

- Opening the live database with a tool that runs migrations or writes.
- Copying only the main file while recent data sits in the WAL.

## Verification

- File hashes of the live database are unchanged by your reads (only the app changes them).
- Query results include the latest activity seen in the app.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. Overnight orchestration of OpenCode agents read their state from the app database without touching the app.
