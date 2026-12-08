---
name: generated-file-ci-parity
description: "Regenerate committed generated artifacts (bundles, packed payloads, lockfile-derived files) so they match what CI produces byte for byte, even on Windows. Use when CI fails with \"generated file is stale\", a freshness test fails after editing a source file, or the generator output differs between Windows and Linux (tar, line endings, sort order)."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Keeping generated files identical to CI

Generate in the same environment as CI, commit the result in the same PR as the source change.

## When to use

- A repository commits generated files and tests their freshness.
- Local regeneration produces a diff CI disagrees with.

## Procedure

1. Find which sources feed the artifact (look at the freshness test).
2. Regenerate after every source change in the same commit.
3. If output differs on Windows, run the generator in a Linux container: `docker run --rm -v "$PWD":/w -w /w python:3.12-slim sh tools/<generator>.sh`.
4. Normalize inputs: LF line endings, sorted file lists, fixed timestamps (`--mtime`, `SOURCE_DATE_EPOCH`), GNU tar options.
5. Run the freshness test locally before pushing.

## Pitfalls

- Editing the artifact by hand.
- Windows-only test failures caused by CRLF: compare with CI before "fixing" the generator.

## Verification

- Freshness test passes locally and in CI.
- Re-running the generator produces no diff.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
