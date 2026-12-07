---
name: post-deploy-health-recheck
description: "Check service health after a deploy without false alarms from the restart window: poll every endpoint with backoff until a settle time, then verify restarts, recent fatal logs and the deployed version. Use when a deploy workflow reports 502 right after restarting, when verifying \"is the deploy finished\", or when writing the health step of a deploy. Includes a recheck script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Health rechecks after a deploy

A 502 during warm-up is not a failure; a 502 after the settle window is.

## When to use

- After restarting gateways, apps or containers.
- A deploy job reported unhealthy services that look fine later.

## Procedure

1. List health URLs per service.
2. Run `node scripts/health-recheck.mjs --settle 90 --interval 5 <url...>`; it reports first-healthy time per URL and fails only on URLs still unhealthy after the settle window.
3. Check container restarts (`docker inspect -f "{{.RestartCount}}"`) and the last minutes of logs for fatal/uncaught errors.
4. Confirm the new version is running (image digest, bundle hash or version endpoint).
5. Report per service: healthy at, restarts, version.

## Scripts

- `scripts/health-recheck.mjs`: polls URLs until each returns 2xx or the settle window expires; prints a table and exits 1 for URLs never healthy.

## Pitfalls

- A deploy check that runs once immediately after restart.
- Health endpoints that return 200 while the service is degraded; add data freshness checks.

## Verification

- All services healthy within the window, zero unexpected restarts, expected version.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Deploy workflows repeatedly saw 502 right after restart, while rechecks a minute later were 200 on all gateways.
