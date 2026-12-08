---
name: merge-gate-all-checks-green
description: "Decide whether a PR may be merged: every required check present and passing for the current head commit, no pending or missing checks, and the owner consent on record. Use when told \"merge when CI is green\", \"scal po zielonym CI\", before running gh pr merge in a script, or when a wait loop might merge early. Includes a gate script for gh pr checks JSON."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Merge only on explicit all-green checks

Absent checks are not passing checks; stale runs for older commits do not count.

## When to use

- An agent merges PRs after CI.
- A new required job was added and older PRs never ran it.

## Procedure

1. Get checks for the head commit: `gh pr checks <n> --json name,state,bucket > checks.json`.
2. Gate: `node scripts/checks-gate.mjs checks.json --require Lint,Tests,Build` exits 0 only if all required names exist and are pass, and nothing is pending or failed.
3. If a required check is missing (new job), update the branch (`gh pr update-branch`) and wait for it.
4. When waiting, poll with a bounded loop on the head SHA (`gh run list --commit <sha>`); never treat the end of a wait loop as success.
5. Confirm the consent covers this PR (quote it). Then merge; make the merge script exit non-zero if the merge did not happen, so chained deploys do not run.
6. After merge, check main CI too.

## Scripts

- `scripts/checks-gate.mjs`: reads gh pr checks JSON and returns PASS only when every required check is present and passing and none is pending.

## Pitfalls

- A watcher that times out and falls through to `gh pr merge`.
- Reading results of a previous run for an older commit.
- Script returning 0 when the merge was refused, so deploy ran anyway.

## Verification

- Gate output lists each required check as pass.
- The merged commit SHA matches the checked head SHA.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat. Two PRs were merged before checks appeared and a merge script once returned 0 without merging.
