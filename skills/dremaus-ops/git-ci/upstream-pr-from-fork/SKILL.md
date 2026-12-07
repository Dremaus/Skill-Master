---
name: upstream-pr-from-fork
description: "Open pull requests to an upstream open-source project from a fork: find the right base branch, ship only the parts that apply to it, handle async fork creation, and squash when asked. Use when contributing a fix to someone else's repository, \"fork and open PRs\", when push to a new fork fails with HTTP 408, or when the fix was developed on a non-default branch."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: git-ci
---

# Contributing upstream from a fork

Target what upstream actually merges, keep the PR self-contained, and respect their process.

## When to use

- A fix made in a local checkout should go upstream.
- The local branch differs from upstream main.

## Procedure

1. Identify the upstream default branch and whether your change depends on code that only exists on a feature branch.
2. If only part of the change applies to upstream main, split it: ship the self-contained part, defer the rest with a note.
3. Fork (`gh repo fork --remote`); fork creation is asynchronous, so retry the first push after a short wait if it fails (HTTP 408/404).
4. Branch from upstream main, apply the commits, run the project's own test command.
5. Write the PR in the project's style: problem, cause, fix, tests, risk. Mention what was not tested.
6. Squash or force-push only when the maintainer or user asks for it.

## Pitfalls

- Opening a PR against a branch that maintainers do not use.
- Including local debugging toggles or logs in the upstream diff.

## Verification

- The PR diff applies cleanly to upstream main and CI of the project runs.

## Origin

Distilled from contributing GPU translation-layer fixes upstream, where only one of two patches applied to the main branch.
