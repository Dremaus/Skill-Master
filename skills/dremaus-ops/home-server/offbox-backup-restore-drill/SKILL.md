---
name: offbox-backup-restore-drill
description: "Set up backups of a small server to another machine and prove them with a restore test: what to copy, how to encrypt and rotate, and how to restore into a scratch container. Use when \"set up backups for the home server/VPS\", before a risky migration, when backups exist but were never restored, or when a reviewer asks for an off-box backup before cutover."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Off-box backups with a restore drill

A backup only counts after a restore into a clean environment passes the same checks as production.

## When to use

- Before moving traffic to a new server.
- A council or reviewer lists "off-box backup" as a condition.

## Procedure

1. List state: databases, uploaded files, config (`.env` stays encrypted), TLS/tunnel credentials (store separately, encrypted).
2. Back up databases with their native tool (SQLite `.backup`, `pg_dump`), then archive with timestamps.
3. Encrypt before it leaves the box (for example `age` with a public key; the private key never sits on the server).
4. Copy to another machine on a schedule (pull from the backup host is safer than push), keep N daily and M weekly copies.
5. Restore drill: decrypt into a scratch directory, start the app container against it, run the smoke test and the row-count check.
6. Write the restore steps into the runbook and the date of the last successful drill.

## Pitfalls

- A backup volume mounted on the same disk is not off-box.
- Scheduled tasks on Windows may need elevated permission; confirm the task actually ran (last run result).
- Backing up secrets in plain text to a synced folder.

## Verification

- Last restore drill date is recorded and passed.
- The backup host has the latest archive and old ones rotate.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. An off-box backup with a working restore was a precondition before the first public cutover.
