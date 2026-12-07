---
name: env-toggle-bisection
description: "Isolate the cause of a crash, leak or slowdown by switching suspected subsystems off one at a time with environment toggles, confirming each toggle is actually active in logs, and reading inconclusive runs honestly. Use when a complex runtime (emulator, game, server) fails and several components are suspects, or when a test run \"survived\" but may not have reached the code path."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: debugging
---

# Bisecting a bug with runtime toggles

One toggle per run, proof the toggle was active, proof the path was reached.

## When to use

- Several subsystems could cause a failure.
- Runs are long and expensive.

## Procedure

1. List suspects and add a toggle per suspect (`APP_SKIP_X=1`) that logs once at startup when active.
2. Define what "reached the path" means (a log line or counter) and what "failure" means.
3. Run baseline, then one toggle per run; record time to failure and key counters in a table.
4. A run that never reaches the path is inconclusive, not a pass.
5. When disabling a suspect does not remove the failure, the suspect is refuted; record it.
6. Remove or document toggles before shipping.

## Pitfalls

- Toggles that are misspelled or read too late, so the run tests nothing.
- Changing two toggles at once.

## Verification

- The results table has, per run: toggle active proof, path reached proof, outcome.

## Origin

Distilled from a long debugging effort on a GPU API translation layer running a console game on a laptop GPU, with test runs done in parallel by another model. Skipping mesh passes did not stop a leak and skipping all passes still showed the slowdown, which refuted two hypotheses.
