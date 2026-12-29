---
name: coding-task-brief
description: "Write a task brief for an autonomous coding agent that it can finish and a reviewer can accept on the first pass: evidence, exact steps, tests to run before handing in, scope limits, and only file references you verified exist. Use when delegating a fix or feature to a background coding agent, when a previous task came back with failing tests, or when a reviewer rejected work because the brief was wrong."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Coding task brief

## When to use

- You hand a change to an agent that works without you watching.
- An earlier attempt returned with failing tests or touched unrelated files.
- The reviewer rejected a task because the brief asked for something impossible.

## Procedure

1. Start with why: the observed failure with evidence (log line, test name, screenshot description) and the root cause if known.
2. List the steps with real paths and symbols. Open each referenced file first; never name a file you have not seen in the current main branch.
3. State the tests the agent must run before handing in, as exact commands, and say they all must pass.
4. Add an explicit out-of-scope list (UI, dependencies, unrelated modules).
5. Include the owner's standing rules (signatures, languages, skill usage) verbatim.
6. Choose the model and mode deliberately: free models for routine work, paid only with consent.
7. After it returns, read the diff and the reviewer's comments before re-delegating; fix the brief if the brief caused the failure.

## Pitfalls

- Briefs that say "fix the tests" without naming them.
- Referencing a file from memory that was renamed or never existed; the agent invents work or the reviewer rejects it.
- Mixing two features in one brief, which produces a diff nobody can review.

## Verification

- Every path in the brief exists on the base branch.
- The returned task reports the listed test commands with passing results.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
