---
name: ci-failure-triage
description: "Classify a failing CI run quickly before changing code: billing or runner problems, stale or missing checks, flaky timing, environment-only failures, real regressions, guard tests and stale generated files. Use when \"CI is failing on the PR, find out why\", jobs fail with no steps, a test fails only locally on Windows, or the same job passes on rerun."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# CI failure triage

Read the log, put the failure in a class, then apply the fix that class needs.

## When to use

- A CI run is red and the cause is not obvious.
- Local and CI results disagree.

## Procedure

1. Open the failing job log (`gh run view <id> --log-failed`).
2. Jobs failed instantly with no steps and an account message: billing or quota. The owner must fix it; then `gh run rerun --failed`.
3. Missing or pending check: wait or update the branch; not a code problem.
4. Fails locally only on Windows (shell tests, CRLF, timeouts) and green on Linux CI: environment-only. Report it; do not change code for it.
5. Timing or heap flake: reproduce in isolation 3 times. Fix the test environment (for example run with `--expose-gc`), never weaken the assertion.
6. Guard tests (grep rules in CI) failing: change your code to meet the rule; ask the owner before adding an exception.
7. Stale generated file: regenerate.
8. Real regression: fix with a test that fails before the fix.

## Pitfalls

- Adding retries or skips to make red go green.
- Reporting a number of passing tests you did not see.

## Verification

- The rerun is green for the right reason, and the explanation names the class and evidence.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
