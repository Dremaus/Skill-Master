---
name: worktree-lifecycle-windows
description: "Create, bootstrap and remove git worktrees for parallel PRs, including Windows file-lock failures, deleted branches under a live worktree and missing dependencies in fresh trees. Use when \"create a worktree for this PR\", a worktree folder cannot be deleted (Permission denied), gh pr merge --delete-branch broke a worktree, or tests fail in a new worktree with \"Cannot find module\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Git worktrees for parallel work on Windows

New name per worktree, install and build before testing, remove with git, and tolerate Windows locks.

## When to use

- Several PRs are prepared in parallel.
- A worktree behaves differently from the main checkout.

## Procedure

1. Create from the remote tip with a unique directory name: `git fetch origin && git worktree add ../repo-<topic>-<n> -b <branch> origin/main`.
2. Bootstrap: install dependencies with the lockfile (`pnpm install --frozen-lockfile`) and build workspace packages the tests import (`pnpm -r build` or the filtered package).
3. Set the local commit identity in the worktree if the global one is unset.
4. Merge with plain `gh pr merge` and delete the remote branch separately (`git push origin --delete <branch>`), so a local worktree is not left pointing at a deleted branch.
5. Remove with `git worktree remove <dir>`; if Windows says Permission denied (a process holds files), close editors/servers, run `git worktree prune`, and leave the folder for later cleanup rather than forcing.
6. Never reuse a directory name of a removed worktree in the same session.

## Pitfalls

- Prettier or linters missing in a fresh worktree, so a format check silently passes.
- Branch created by a failed `worktree add -b` still exists; delete or reuse it explicitly.

## Verification

- `git worktree list` shows only active trees.
- Format, lint and tests run in the worktree with installed tools.

## Origin

Distilled from a monorepo with many parallel agent sessions, several CI jobs and frequent merges and deploys approved by the owner in chat.
