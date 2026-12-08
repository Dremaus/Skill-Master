---
name: commit-identity-noreply
description: "Make sure commits pushed to public repositories use a noreply identity and never a private e-mail, including fresh clones and worktrees with no identity set. Includes a script that checks a commit range. Use when committing in a new clone, before pushing to a public repo, when git says \"Author identity unknown\", or when asked to check commit e-mails."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Commit identity with a noreply address

Set the identity locally per repository, and check the range before every push.

## When to use

- A fresh clone or worktree has no user.name/user.email.
- Pushing to a public repository.

## Procedure

1. Set repository-local identity: `git config user.name "<account>"` and `git config user.email "<id>+<account>@users.noreply.github.com"` (or the account noreply form).
2. Do not reuse an identity seen in older commits of that repo if it is a private e-mail.
3. Before pushing: `node scripts/check-commit-emails.mjs origin/main..HEAD` exits 1 if any author or committer e-mail is not a noreply address.
4. If a wrong e-mail slipped into unpushed commits: `git rebase -r <base> --exec "git commit --amend --no-edit --reset-author"` after fixing the config.
5. If already pushed to a public repo, tell the owner; rewriting public history needs their decision.

## Scripts

- `scripts/check-commit-emails.mjs`: lists commits in a range whose author or committer e-mail is not a GitHub noreply address; exit 1 if any.

## Pitfalls

- Global identity on a shared machine belongs to the user, not to the agent account.
- Co-author trailers can also contain e-mails; check them too.

## Verification

- Checker exits 0 for the range being pushed.

## Origin

Distilled from work across several repositories where fresh clones had no identity and older history used a private address that must not be reused.
