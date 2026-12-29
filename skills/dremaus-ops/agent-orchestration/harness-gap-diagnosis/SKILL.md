---
name: harness-gap-diagnosis
description: "When a delegated agent fails or produces weak work, look for the missing capability or wrong default in the agent harness (tools, limits, mode, permissions) and fix that, instead of only retrying the task. Use when an agent writes that it had no access to something, when the same kind of task keeps failing, or when a reviewer rejects work as unverified."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Harness gap diagnosis

## When to use

- The agent's own output says "no internet access", "cannot run tests" or "tool not available".
- Several tasks of one kind fail the same way.
- The owner asked to fix the cause in the product, not to redo the task by hand.

## Procedure

1. Read the agent's transcript or report for statements about missing access; quote them.
2. List the tools, limits and defaults the harness gives this task type and compare with what the task needed.
3. Decide whether the gap is a harness defect (missing read-only web tools, wrong default mode, no test runner) or a brief defect.
4. Fix the harness with a scoped change and tests (for example add read-only web search and fetch with per-task call limits and SSRF protection).
5. Re-run the original task only after the harness fix is deployed.
6. Record the cause and the fix in the project log.

## Pitfalls

- Redoing the task yourself, which hides the defect.
- Granting broad capabilities (shell, write access) when read-only would do.
- Assuming the model is weak when the harness withheld the tool.

## Verification

- The re-run task uses the new capability and passes review.
- The harness change has tests for limits and blocked cases.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
