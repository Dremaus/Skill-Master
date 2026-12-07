---
name: pr-deploy-rollback-section
description: "Write and check pull request descriptions that say how the change is deployed, how to verify it, and how to roll it back, so an owner can approve a merge from a phone. Use when opening a PR that changes a server, data, config or app release, when a reviewer asks \"how do we undo this\", or when asked to add \"deploy and rollback\" sections. Includes a checker script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# PR sections for deploy and rollback

Every PR that touches something running in production states deploy steps, verification and rollback, in that order.

## When to use

- Opening a PR that will be deployed after merge.
- Reviewing PRs before an owner approves them.

## Procedure

1. Use headings `## Deploy`, `## Verify` and `## Rollback` (Polish: `## Wdrożenie`, `## Weryfikacja`, `## Wycofanie`).
2. Deploy: who runs it (CI on merge, manual), the exact command or workflow, and what restarts.
3. Verify: the checks with expected results (status codes, counts, UI step).
4. Rollback: the exact command or revert, data restore if any, and the time it takes. "Revert the PR" alone is not enough when data or config changed.
5. Mark BREAKING changes and required manual steps at the top.
6. Check the body: `node scripts/check-pr-body.mjs pr-body.md` (exits 1 if a section is missing or empty).

## Scripts

- `scripts/check-pr-body.mjs`: validates that a PR body has non-empty Deploy, Verify and Rollback sections (English or Polish headings).

## Pitfalls

- Rollback that ignores migrations or env changes.
- Copying a template with placeholder text that nobody filled in.

## Verification

- Checker passes on the PR body.
- A reviewer can execute rollback from the text alone.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
