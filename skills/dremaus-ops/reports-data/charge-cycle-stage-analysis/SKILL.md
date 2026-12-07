---
name: charge-cycle-stage-analysis
description: "Classify charger stages (bulk, absorption, float, discharge) from voltage and current history, detect charge cycles that never complete or stay in bulk too long, and turn that into diagnostics. Use when \"chargers stay in bulk for days\", \"batteries do not last the night\", designing automatic diagnostics for charge cycles, or reviewing battery history from inverter/charger monitoring systems. Includes a classifier."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Charger stage analysis from battery history

Stage changes are visible in voltage plateaus and current decay; long bulk with high voltage is a finding.

## When to use

- Battery history is available as voltage/current samples.
- An owner suspects charging never completes.

## Procedure

1. Get the battery chemistry and the charger set points from documents (absorption and float voltages).
2. Classify samples: `node scripts/charge-stages.mjs history.csv --absorption 28.4 --float 27.6`; it labels discharge (current < 0), bulk (rising V below absorption), absorption (near absorption with decaying current), float (near float, low current).
3. Report stage durations per day and flag: bulk longer than N hours, no float reached within 24 h, absorption never ending.
4. Correlate with loads and sources (shore, generator, solar) before concluding a fault.
5. Turn confirmed patterns into automatic diagnostics with thresholds from the chemistry, not one global number.

## Scripts

- `scripts/charge-stages.mjs`: labels CSV samples (time,voltage,current) with charge stages and reports stage durations and long-bulk warnings.

## Pitfalls

- Charger-reported state and battery-measured voltage can disagree; say which you used.
- Solar or other sources keep voltage up and fake float.

## Verification

- Stage durations match a day the owner observed on site.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. Chargers held bulk around 29 V for many hours on a yacht; diagnostics were extended to detect bulk without completion.
