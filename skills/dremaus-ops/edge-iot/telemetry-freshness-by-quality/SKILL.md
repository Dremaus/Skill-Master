---
name: telemetry-freshness-by-quality
description: "Measure whether telemetry is really live by the age of the newest good-quality value per point, not by gateway reachability or the newest timestamp of any value, so refreshed \"bad\" or stale-repeated values do not hide outages. Use when a heartbeat says OK but values are frozen, designing data-trust or freshness checks, or when a dashboard shows old readings as current. Includes a freshness function."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Data freshness based on good-quality points

Freshness = now minus the latest timestamp of a value whose quality is good.

## When to use

- Monitoring shows green while users see stale data.
- Points carry quality flags.

## Procedure

1. For each point keep the last good timestamp separate from the last received timestamp.
2. Compute per point and per device: `node scripts/freshness.mjs points.json --max-age 300` returns stale points and the share of stale points.
3. Alert on the share of stale critical points, not on reachability alone.
4. Show staleness in the UI (age badge) and grey out stale values.
5. Mute diagnostics that depend on a point known to be physically broken, and record why.

## Scripts

- `scripts/freshness.mjs`: computes per-point age of the newest good-quality sample and the stale share for a device.

## Pitfalls

- Change-only reporting: a value that does not change can be fresh; use a keepalive or heartbeat value from the source.
- Counting points that are expected to be static (configuration) as stale.

## Verification

- Unplugging a source makes its points stale within max-age while the gateway still answers health checks.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. A heartbeat watched only gateway reachability and the newest timestamp; refreshed bad points hid frozen data.
