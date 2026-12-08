---
name: container-self-update-with-rollback
description: "Design or review a nightly updater that pulls new container images, backs up data, gates on health checks and an HTTP smoke test, and rolls back automatically. Use when building \"auto deploy on merge\" for a single home server or small VPS without Kubernetes, a systemd timer that runs docker compose pull, or when an updater keeps rolling back and you need to find why."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Nightly container self-update with gates and rollback

Pull, snapshot, switch, verify, and roll back without a human, with logs that explain every decision.

## When to use

- Apps publish images to a registry and a small server should pick them up on its own.
- An existing updater rolled back every night.

## Procedure

1. Record the current image digests for every service before pulling (`docker compose images --format json` or `docker inspect --format "{{.Image}}"`).
2. Pull new images; if a pull fails for some services, keep those on the old digest and continue only with complete pulls (partial-pull baseline).
3. Back up stateful data first (database file copy or dump) and record row counts of critical tables.
4. Recreate only the changed services, then gate: container health = healthy within N seconds, and an HTTP smoke test (status and a content marker per site).
5. On any gate failure, re-tag/restore the previous digests, recreate, re-run the smoke test, and log `ROLLBACK reason=<gate>`.
6. Compare row counts after the update; a drop is a failure even if HTTP is fine.
7. Run from a systemd timer with `Persistent=true` and a lock (`flock`) so two runs never overlap; write a one-line summary per run.

## Pitfalls

- Smoke markers tied to page copy break when content changes; every night then rolls back. Use stable markers (a meta tag or health endpoint).
- Smoke tests using `cmd | grep -q` under `pipefail` fail randomly on large pages (SIGPIPE 141).
- Reading domains for the smoke test from a hard-coded list instead of the same env file Caddy uses.
- Testing rollback only in theory: run it once on a copy (docker-in-docker or a spare host).

## Verification

- A forced bad image triggers rollback and the site returns to the previous version.
- Row counts are equal before and after.
- Timer status shows the next run and the last result.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. The updater once rolled back every night because the smoke marker text was removed from the new homepage.
