---
name: subagent-capacity-fallback
description: "Keep delegated agent sessions (OpenCode, Codex, other CLIs) moving when subscriptions, free quotas or providers run out: pick the model by task difficulty, detect quota and timeout errors early, switch to a working model, and never run two sessions on the same worktree. Use when a sub-agent session stalls on 429 or quota errors, when it timed out with no output, or when two sessions appear for the same task."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Subagent capacity fallback

## When to use

- A queued session exits with code 1 after a minute.
- Logs show quota, usage-limit or response-header timeouts.
- The owner sees two sessions with the same title working on the same files.

## Procedure

1. Map tasks to models by difficulty: hard analysis and design on the strongest allowed model, routine edits on a cheap or free one.
2. After starting a session, check within two minutes that its log grows and contains tool steps, not only errors.
3. Read the first error: subscription window limits, free-tier quotas and provider timeouts have different reset times; note when each resets.
4. Switch to a model that currently works; record the switch and the reason.
5. Before starting, list running processes for that worktree; if another session (for example one the owner restarted in a desktop app) is active, stop only your own and queue yours after it.
6. Gate the next stage on the other session's commit, not on a timer.

## Pitfalls

- Restarting the same model in a loop while its quota is exhausted.
- Killing a session you did not start.
- Two sessions writing the same files, then merging garbage.

## Verification

- Exactly one session per worktree; its log shows tool steps.
- The log notes which model ran each stage and why it changed.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
