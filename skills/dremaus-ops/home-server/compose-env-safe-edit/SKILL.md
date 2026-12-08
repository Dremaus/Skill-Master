---
name: compose-env-safe-edit
description: "Change values in .env files used by Docker Compose on servers without breaking them: newline guards, no duplicate keys, root-owned files, CRLF, and required-variable syntax that aborts deploys. Use when adding or rotating a variable in a server .env, after an append \"glued\" a key to the previous line, or when compose fails with \"required variable is missing a value\". Includes an upsert/lint script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Safe edits of .env files used by Compose

Upsert one key with a backup, keep one key per line, LF endings, and choose :? only for variables that truly must exist.

## When to use

- Adding, changing or rotating a value in a Compose .env on a server.
- A deploy failed right after an .env change.

## Procedure

1. Back up: `sudo cp .env .env.bak-<ts>` (files created with sudo are root-owned; edit with sudo or fix ownership deliberately).
2. Lint: `node scripts/env-upsert.mjs lint .env` reports duplicate keys, missing final newline, CRLF and lines that are not KEY=VALUE.
3. Upsert: `node scripts/env-upsert.mjs set .env KEY` reads the value from the `ENV_VALUE` environment variable (so it never appears in the command line or history) and writes atomically.
4. In compose files, use `${VAR:?message}` only for variables without which the service must not start; optional ones use `${VAR:-default}`.
5. Recreate only services that use the variable (`docker compose up -d <svc>`); `restart` does not reload env.
6. Verify by checking that the variable is set inside the container without printing it: `docker compose exec <svc> sh -c '[ -n "$KEY" ] && echo set'`.

## Scripts

- `scripts/env-upsert.mjs`: lint an .env file (duplicates, CRLF, missing final newline, malformed lines) and set one key atomically with the value taken from ENV_VALUE.

## Pitfalls

- `echo KEY=v >> .env` on a file without a trailing newline joins two keys on one line.
- Printing the .env or `docker inspect` output into logs leaks secrets.

## Verification

- Lint is clean; the service starts; the key is reported as set without revealing its value.

## Origin

Distilled from operating a small Docker Compose server and a VPS, where these mistakes happened at least once. An append once glued a new key to the previous line, and a `:?` default for an optional database password aborted a deploy.
