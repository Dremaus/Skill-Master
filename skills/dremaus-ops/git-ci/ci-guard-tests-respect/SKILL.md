---
name: ci-guard-tests-respect
description: "Work with CI guard rules (grep checks that forbid fetch calls, write endpoints, PUT methods or certain paths in some packages) without weakening them: change the code to comply, or ask for a narrow, asserted exception. Use when a CI guard or \"read-only\" test fails on your change, when a lint rule forbids a call you need, or when tempted to disable a check."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Respecting CI guard tests

A guard encodes a safety decision; comply first, and add exceptions only with consent, narrowly and with an assertion.

## When to use

- A guard step in CI fails on a word or pattern in your diff.
- A read-only boundary test lists allowed endpoints.

## Procedure

1. Read the guard and the reason it exists (comment, doc, ADR).
2. Comply if possible: rename a route, move the code to the package allowed to do it, use the approved method (for example POST instead of PUT when the bundle guard forbids PUT).
3. Avoid false positives from text: guards that grep for strings also match comments; rephrase the comment.
4. If an exception is really needed, ask the owner, then make it narrow (one file, one pattern) and add an assertion that fails if the exception grows.
5. Update allow-lists in tests explicitly when adding an approved endpoint.

## Pitfalls

- A leak or masking guard that asserts a very short string (one character, a common prefix) starts failing after you add an unrelated response field. Find the exact matching substring first; if it is not the secret, tighten the assertion to the distinctive fake secret instead of renaming your field or deleting the guard.

- Editing the CI workflow to skip the guard.
- Wrapping an assertion in a condition so it never runs.

## Verification

- Guard passes without changes to its rule, or with a documented, asserted exception approved by the owner.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
