---
name: merge-conflict-resolution-checks
description: "Resolve merge conflicts without silently losing code: correct use of ours/theirs, checking out MERGE_HEAD versions, and a scan for leftover markers, unbalanced braces and duplicated functions created by auto-merge. Use when resolving conflicts in CSS/TS/JS, after \"git checkout --theirs did nothing\", or when CI fails after a merge with \"Unclosed block\" or duplicate declarations. Includes a scanner."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Merge conflict resolution checks

After every conflict resolution, scan for the three classic leftovers: markers, braces, duplicates.

## When to use

- A merge or rebase produced conflicts.
- A formatter fails right after a merge.

## Procedure

1. To take one side for a whole file during a merge: `git checkout --ours <f>` / `--theirs <f>` only while the file is still conflicted. After `git add`, use `git checkout MERGE_HEAD -- <f>` (theirs) or `git checkout HEAD -- <f>` (ours).
2. For add/add conflicts in test files, keep both blocks and rename helpers if they collide.
3. Run `node scripts/conflict-scan.mjs <changed files>` to find conflict markers, brace imbalance (CSS/JS/TS) and duplicate function or class declarations.
4. Run the formatter and type checker; they catch what the scan misses.
5. Compare against both parents for the files you resolved: `git diff MERGE_HEAD -- <f>` should show only intended differences.

## Scripts

- `scripts/conflict-scan.mjs`: reports conflict markers, unbalanced braces and duplicate top-level function/class names in the given files.

## Pitfalls

- Taking one whole side in stacked PRs can drop the other side's fixes; verify no code from main was lost.
- CSS conflict resolution that eats a closing brace.

## Verification

- Scanner reports no findings.
- Formatter, lint and tests pass.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat. A resolved stylesheet lost a closing brace, and an auto-merge duplicated a function.
