---
name: agent-report-review-followup
description: "Review a report written by another coding agent, separate verified facts from claims, check the claims that matter, and write the next prompt for that agent. Use when the user pastes an agent's report and says \"analyse it and write the next prompt\", \"przeanalizuj i kolejny prompt\", or \"what should I tell it now\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Reviewing an agent report and writing the follow-up prompt

Score the report on evidence, verify the critical claims yourself, and send back a prompt that closes the gaps.

## When to use

- Another agent finished a batch and reported results.
- The user wants a decision and a ready-to-paste follow-up.

## Procedure

1. Split the report into: done with evidence (commit, test output, URL), done without evidence, not done, risks.
2. Spot-check the critical claims yourself where you can (open the PR, run the test, curl the URL). Label unchecked claims as such.
3. Look for scope creep and rule breaks (pushed to main, touched forbidden files, secrets in logs).
4. Decide: accept, accept with fixes, or reject.
5. Write the follow-up prompt: context in two lines, the exact gaps to close, constraints repeated (branch/PR only, no merge, privacy), required evidence in the reply, and a stop condition.
6. Keep the prompt self-contained: the agent may not have your context.

## Pitfalls

- Passing on numbers ("E2E 11/11") without checking they still hold after later commits.
- Prompts that say "fix everything" with no acceptance criteria.

## Verification

- Every accepted item has evidence.
- The prompt lists deliverables and how they will be verified.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone.
