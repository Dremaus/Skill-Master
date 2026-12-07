---
name: external-model-test-prompt
description: "Write a prompt that asks another model or agent to run and test your change independently and report back in a fixed format, with a verdict, exact commands, environment and raw evidence. Use when the user says \"give me a prompt for DeepSeek/another agent to test your solution\", or when a change must be tested on a machine you cannot run."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Prompt for another model to test your change

Give the tester the what, the how, and the report shape; ask for raw logs, not opinions.

## When to use

- The change needs a run on hardware or software you cannot access.
- Independent verification is wanted.

## Procedure

1. Context: what changed (commit/branch), what it should fix, and how to get it.
2. Exact steps to run, with environment toggles and the expected duration.
3. What to measure (counters, log lines, screenshots) and what counts as pass/fail.
4. Report format: Verdict (reproduced / fixed / inconclusive), commands run, environment, key log excerpts, numbers in a table.
5. Ask the tester to confirm that each toggle was actually active (log line), and to say what it did not test.
6. Ask for no secrets or personal paths in the report.

## Pitfalls

- Letting "it seems fine" count as a pass.
- Not asking whether the test reached the code path (an inconclusive run looks like a pass).

## Verification

- The prompt has pass/fail criteria and a report template.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. Iterative GPU-layer debugging ran test prompts on another model, and several runs turned out inconclusive because the path was never reached.
