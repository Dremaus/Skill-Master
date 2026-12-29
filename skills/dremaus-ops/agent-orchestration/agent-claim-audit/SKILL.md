---
name: agent-claim-audit
description: "Before reporting work as done, audit your own or another agent's claims: tests that were really run, mechanisms that exist in code, numbers that still hold after later commits, and references that resolve. Use when finishing a large task, before writing \"all tests pass\" or \"implemented\", when an adversarial reviewer found overclaims, or when asked to verify documentation against code."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Auditing claims before reporting them

Every claim in a report needs a pointer to evidence; claims without one are rewritten as plans or removed.

## When to use

- A report, PR body or doc states capabilities or results.
- Documentation was written faster than code.

## Procedure

1. List every claim (feature works, test count, coverage, deployment state).
2. For each, find the evidence: file and function, test name and its last run output, URL response.
3. Re-run checks invalidated by later commits.
4. Rewrite unsupported claims as "(plan)" or "not verified", and remove references to tests that do not exist.
5. Optionally ask an independent reviewer with the same rubric; fix until both pass.

## Pitfalls

- An assistant says it keeps working in the background or that a workflow will publish a site. Check commit times, CI conclusions, the hosting status API and the last tool-call time; a workflow file is not a deployment, and a write logged as ok without a matching commit is a failed write.

- Docs describing mechanisms that are only planned.
- Fake test references that look plausible.

## Verification

- A table claim -> evidence with no empty evidence cells.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. An independent reviewer found overclaims and invented test references in a large documentation batch; they were fixed or marked as plans.
