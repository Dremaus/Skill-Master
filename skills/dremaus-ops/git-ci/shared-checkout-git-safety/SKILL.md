---
name: shared-checkout-git-safety
description: "Rules for committing in a repository where the user or other agents have uncommitted work: explicit paths only, no stash, no reset, no broad add, and how to recover if you staged someone else's files. Use when working in a checkout that is not yours alone, when told \"do not touch my WIP\", or after accidentally running git add -A or git stash."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Git safety in a shared working copy

Stage only your files by path, and leave everything else exactly as you found it.

## When to use

- `git status` shows changes you did not make.
- Several sessions share one folder.

## Procedure

1. Before starting, record `git status --porcelain` so you know what was already dirty.
2. Stage by explicit path: `git add path/to/file1 path/to/file2`. Never `git add -A`, `git add .` or `git add <dir>` that contains others' untracked files.
3. Before commit: `git diff --cached --name-only` must list only your files.
4. If you staged others' files: `git restore --staged <file>` (or `git rm --cached` for new files) - their working copy stays intact.
5. Never `git stash`, `git reset --hard`, `git checkout -- .` or switch branches in a shared checkout. If you ran `git stash` by mistake, `git stash pop` immediately and confirm the files are back.
6. For work that needs a clean tree, use `git worktree add ../<new-dir> -b <branch> origin/main`.

## Pitfalls

- CI fails because a commit included someone's half-finished files.
- `git checkout origin/main -- .` to "lint main" overwrites working files.

## Verification

- `git show --stat HEAD` lists only intended files.
- The pre-existing dirty files are still dirty and unchanged.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat. A broad add once committed the owner's untracked files and broke CI; a mistaken stash was popped immediately.
