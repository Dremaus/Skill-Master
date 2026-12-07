---
name: session-continuation-prompt
description: "Write a handover prompt that lets a fresh agent session continue the work without the old context: state, rules, what is done and verified, what is open, what not to touch, and how to report. Use when \"give me a prompt for another session to continue\", the context is running out, or work moves to another tool or model."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Writing a continuation prompt for a new session

A new session knows nothing; the prompt carries the facts, the rules and the next step.

## When to use

- Handing work to another session, model or tool.
- Before a long session is closed.

## Procedure

1. Role and goal in two sentences.
2. Location: repository, branch, last commit SHA, and which folders belong to someone else.
3. Rules that apply (PR only, no merge without consent, no secrets in chat, read-only systems).
4. Done and verified (with evidence), done but unverified, open items in priority order.
5. Known traps found so far (one line each).
6. First three actions for the new session and the report format expected back.
7. Leave out secrets, private addresses and personal data; point to where they are stored instead.

## Pitfalls

- Copying the whole chat log instead of distilled state.
- Forgetting the "do not touch" list, so the new session overwrites parallel work.

## Verification

- A reader with no context could start the first action from the prompt alone.
- No secret or personal value appears in the prompt.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone.
