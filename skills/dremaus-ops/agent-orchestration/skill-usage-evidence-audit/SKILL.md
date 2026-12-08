---
name: skill-usage-evidence-audit
description: "Produce an honest audit of which agent skills were applied in a task, each with file and pattern evidence, instead of listing skill names to reach a quota. Use when the owner asks \"work with at least N skills and check yourself that you used them\", or asks which skills influenced the result."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Proving which skills were used

A skill counts only if the diff or the process shows its specific rule being applied.

## When to use

- A task requires using a number of skills.
- A report lists skills used.

## Procedure

1. For each skill, write the one rule from it that applies to this task.
2. Give every loaded skill its own row, used or not; never group the rest as "others" or "n/a".
3. Find evidence: a file and line, a command run, a test added, or a decision recorded that follows that rule.
4. Mark a skill as used only with evidence; list rejected skills with the reason (not applicable, no change resulted).
5. If the count falls short, say so; do not invent usage.
6. Store the audit table with the work (docs or PR).

## Pitfalls

- Listing loaded skills as used.
- Counting the same evidence for several skills.

## Verification

- Each "used" row has distinct evidence that a reviewer can open.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. A multi-repo improvement task reached 52 skills with evidence and explicitly listed the ones rejected.
