---
name: static-site-atomic-deploy
description: "Deploy a static site directory to a server behind a reverse proxy from an exact git commit, with a backup, an atomic swap, a check and a ready rollback script. Use when \"deploy the portfolio/landing page\", updating files served by Caddy or nginx from a directory, or when a previous deploy left a half-copied site."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Atomic static site deploy with rollback

Ship a commit, not a working tree; swap directories, never copy over the live one.

## When to use

- A static site lives in a directory mounted into Caddy/nginx.
- You need a one-command rollback.

## Procedure

1. Export the exact commit: `git archive --format=tar <sha>:<site-dir> | ssh <host> "D=$HOME/staging/site-<sha>; rm -rf $D; mkdir -p $D; tar -x -C $D"`.
2. On the server, a deploy script: copy the live dir to `backups/site-<ts>`, write `rollback.sh` that restores it, then `mv` the new dir into place (same filesystem, so it is atomic).
3. Restart or reload the proxy only if config changed; static files usually need no restart.
4. Check the key URLs (status 200, new headline or version marker present) and run `rollback.sh` automatically if a check fails.
5. Print the backup path and the rollback command in the deploy output and the PR.

## Pitfalls

- `rsync --delete` into the live directory serves a mix of old and new files during the copy.
- Deploying from a dirty working tree ships files that are not in git.
- CDN caches serve old CSS after deploy; version asset URLs.

## Verification

- The served page shows the new marker through the public URL.
- `rollback.sh` exists and points at the backup.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures.
