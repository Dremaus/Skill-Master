---
name: owner-status-report-nontechnical
description: "Report progress to a busy, non-technical owner reading on a phone: what changed, what works now, what they must click or decide, and what is not verified, in their language, without jargon or internal IDs they cannot use. Use when ending a work session, when the owner writes \"jak tam?\", \"status?\", or asks what to do next."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Status reports for a non-technical owner

Three blocks: done and verified, waiting for you, not done or not verified.

## When to use

- Ending a session or answering "how is it going".

## Procedure

1. Start with the outcome in one sentence.
2. Done and verified: bullets with the evidence in plain words ("the site opens on the phone: checked").
3. Waiting for you: each action with exactly what to click or type and why.
4. Not done / not verified: honest list, with the next step.
5. Links: PRs or pages as clickable links; no raw IDs without context.
6. Write in the owner's language; keep it under ~15 lines.

## Pitfalls

- Long technical narration.
- Hiding unverified parts inside "done".

## Verification

- The owner can act on the report without asking a follow-up question.

## Origin

Distilled from many sessions with an owner who works on site (boats, server room) and reads reports on a phone, often in Polish.
