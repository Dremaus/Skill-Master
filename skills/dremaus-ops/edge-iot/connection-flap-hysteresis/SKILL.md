---
name: connection-flap-hysteresis
description: "Stop UI and alerts from flapping between online and offline when a link has short drops: require N consecutive failures to go offline and M successes to come back, with a minimum hold time and timeouts tuned to the link. Use when a device \"keeps disconnecting every few seconds\", a websocket reconnects constantly, or alerts fire and clear in a loop. Includes a state machine."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Stopping online/offline flapping with hysteresis

Change state only on sustained evidence; show "degraded" in between.

## When to use

- Status toggles many times per hour on unstable links.

## Procedure

1. Measure the drop pattern first (duration and frequency of failures).
2. Use `scripts/hysteresis.mjs` `createHysteresis({ downAfter: 3, upAfter: 2, minHoldMs: 30000 })` and feed each probe result.
3. Set request timeouts above the link's normal latency spikes.
4. Expose three states: online, degraded (some failures), offline.
5. Log transitions with reason so flapping can be audited.

## Scripts

- `scripts/hysteresis.mjs`: a small state machine that turns probe results into stable online/degraded/offline states with thresholds and a minimum hold time.

## Pitfalls

- Hiding a real outage with thresholds that are too high.
- Fixing the UI tile instead of the connection; the owner may want the link fixed.

## Verification

- Replay of recorded probe results gives at most one transition per real outage.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. A unit flapped every few seconds; hysteresis and longer timeouts fixed the symptom and the link itself was also investigated.
