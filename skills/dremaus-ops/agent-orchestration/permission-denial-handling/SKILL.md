---
name: permission-denial-handling
description: "What to do when an action is denied by the permission system, a safety classifier or a hook: stop that action, do not route around it, record it, and ask the user with a precise request. Use when a command is blocked (\"denied by auto mode\", hook rejection, sandbox refusal), when tempted to try an equivalent command, or when a production write needs explicit consent."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Handling permission denials

A denial is an answer. Change the plan, not the wording of the command.

## When to use

- A tool call is refused.
- An action touches production, secrets, CI rules or another person's system.

## Procedure

1. Stop the denied action. Do not retry with a different tool or an equivalent command.
2. Finish the parts of the task that do not need it.
3. Ask the user in one precise sentence: what, where, why it is needed, and what happens if they say no.
4. Offer an alternative that needs no special permission (read-only check, a command for the user to run).
5. When the user approves, act only within the approved scope and note the approval.
6. List denied actions in the final report.

## Pitfalls

- Running the same thing through a script file to avoid the check.
- Treating approval of one action as approval of similar ones later.

## Verification

- The report lists denials and how each was resolved.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. Denials covered killing all node processes, weakening a test, opening firewall rules and editing CI; each was resolved by asking or choosing a safer path.
