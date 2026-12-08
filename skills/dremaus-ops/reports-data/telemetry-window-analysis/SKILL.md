---
name: telemetry-window-analysis
description: "Analyse device telemetry for a local-time window: convert to UTC with DST, pull only that range, carry states across gaps, distinguish single samples from averages, and produce charts and a timeline. Use when asked \"analyse what happened between 9:00 and 14:30\", reconstruct generator/charger/battery behaviour from history, or when a timeline shows impossible state changes caused by data gaps. Includes a time-window helper."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Analysing a telemetry time window

Get the window right, fill gaps honestly, and describe the data you actually have.

## When to use

- An incident or test must be reconstructed from time series.
- Owner gives local times; the database stores UTC.

## Procedure

1. Convert the window: `node scripts/time-window.mjs 2026-03-29T09:00 2026-03-29T14:30 Europe/Warsaw` prints the UTC range (DST-aware).
2. Query only that range at the finest resolution available; note the resolution.
3. For state signals (on/off, mode), forward-fill the last known state across gaps and mark the gap; do not invent transitions.
4. For numeric signals, say whether values are single samples or averages; never call samples "1-minute averages".
5. Build the timeline: events with local time, value, and source signal; separate operator actions reported by the user from what the data shows.
6. Plot with the local time axis and mark gaps.

## Scripts

- `scripts/time-window.mjs`: converts a local-time window in an IANA time zone to UTC and forward-fills state samples across gaps (module and CLI).

## Pitfalls

- Decimal-comma CSV values parsed as text.
- Gaps rendered as a state change (an "off" at the gap start).
- Adding loads from another bus to a generator's load.

## Verification

- Window boundaries checked against one known event time.
- Every gap is visible in the chart and stated in the text.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. A generator load test analysis once showed a false "autostart off" at a data gap until states were carried over gaps.
