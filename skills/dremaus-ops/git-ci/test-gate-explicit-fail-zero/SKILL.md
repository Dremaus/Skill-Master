---
name: test-gate-explicit-fail-zero
description: "Gate commits and claims on an explicit test summary (fail 0, all suites ran) instead of exit codes of chained commands that can pass by accident. Use when about to commit or say \"tests pass\", when a command chain with && and grep could mask failures, or when reporting test counts to an owner."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Commit only after an explicit zero-failure result

Read the summary line; quote it; commit only on fail 0 with the expected number of tests.

## When to use

- Committing after running tests.
- Writing a status report with test numbers.

## Procedure

1. Run the test command with output captured to a file.
2. Read the summary (`tests N, pass N, fail 0`) and compare N with the expected count (a drop means tests were skipped or not discovered).
3. Do not chain `test && grep something && git commit`: grep can succeed while tests failed earlier in a pipeline without pipefail.
4. If a test was flaky, rerun it in isolation and say so in the report.
5. Quote the summary line in the PR or report; if you did not run a suite, say "not run".

## Pitfalls

- Claiming an earlier pass after a later commit changed the code.
- Counting suites that crashed as passed.

## Verification

- The quoted summary shows fail 0 and the expected test count for the commit being pushed.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat. A commit once went in with a failing test because a grep in the chain returned 0.
