---
name: branch-recut-foreign-commits
description: "Fix a PR whose branch accidentally contains commits that are not yours (from a stale local main or another session): re-cut from origin/main, cherry-pick only your commits, and force-push only your own branch. Use when a PR diff shows unrelated files, CI fails on files you never touched, or \"my branch was based on local main\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Re-cutting a branch that carries foreign commits

Rebuild the branch from the remote base with only your commits; never rewrite shared branches.

## When to use

- `git log origin/main..HEAD` lists commits you did not make.
- A PR shows changes from someone else's work.

## Procedure

1. List the commits: `git log --oneline origin/main..HEAD` and mark yours.
2. Create a fresh branch: `git switch -c <branch>-v2 origin/main` (or reset your branch in a separate worktree).
3. `git cherry-pick <your-sha>...` in order; resolve conflicts.
4. Run format, lint and tests.
5. Update the PR: push the new branch and change the PR head, or force-push with lease to your own PR branch only (`git push --force-with-lease`).
6. Tell the owner which foreign commits were dropped and that they still exist on their original branch; do not delete branches that may be the only reference to someone's work.

## Pitfalls

- A clone whose `origin` points to a local path pushes branches to the wrong place; check `git remote -v`.
- Force-pushing a branch someone else uses.

## Verification

- `git log origin/main..HEAD` shows only your commits.
- The PR diff lists only intended files and CI passes.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
