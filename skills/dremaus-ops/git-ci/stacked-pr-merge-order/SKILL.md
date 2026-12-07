---
name: stacked-pr-merge-order
description: "Merge a chain of stacked PRs (each based on the previous branch) in the right order with squash merges, retargeting bases and resolving the duplicate-change conflicts that squash creates, without losing code. Use when PR B is based on PR A's branch, after squash-merging A the next PR shows conflicts or a huge diff, or when planning review batches as stacked PRs."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Merging stacked pull requests

Merge from the bottom, retarget the next PR to main, and rebuild it onto main before merging.

## When to use

- Work is split into dependent PRs.
- A squash merge made the next PR conflict.

## Procedure

1. Keep a list of the stack: PR, branch, base.
2. Merge the bottom PR when green and approved.
3. Retarget the next PR to main (`gh pr edit <n> --base main`).
4. Rebuild its branch onto main: `git rebase --onto origin/main <old-base-branch> <branch>` (drops the already-squashed commits), resolve, test, `git push --force-with-lease`.
5. Check that no change from main or from the lower PR was lost (`git diff origin/main...<branch>` shows only this PR's work).
6. Repeat up the stack; do not merge several at once without checks between.

## Pitfalls

- Merging with `-X ours` blindly can drop fixes.
- Branch created from main when it needed the lower PR's content; recreate it stacked.

## Verification

- Each PR diff, after retarget, contains only its own changes and CI is green.

## Origin

Distilled from repositories where features landed as stacked PRs and squash merges repeatedly produced conflicts in the next PR.
