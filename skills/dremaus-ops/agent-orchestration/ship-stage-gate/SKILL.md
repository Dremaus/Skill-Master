---
name: ship-stage-gate
description: "Decide whether a product increment ships and as what (local demo, private beta, public beta, production) using explicit criteria: legal and safety risk, data correctness, verification evidence, rollback, and who is exposed. Use when asking \"should we release this\", \"ship or not\", \"public beta or production\", or after a big content or feature batch."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Deciding the release stage: demo, beta or production

Name the audience, list the gates, pick the highest stage whose gates all pass.

## When to use

- A batch of work is done and the owner wants to know what to do with it.

## Procedure

1. List stages and their audience (owner only, invited testers, anyone, paying users).
2. Gates per stage: tests and checks green; content verified against sources; legal/safety disclaimers; privacy; monitoring; rollback; support capacity.
3. Mark each gate pass/fail with evidence; a failing gate blocks that stage and above.
4. Get dissent: ask for the strongest argument against shipping (a skeptic voice).
5. Recommend the highest passing stage plus the conditions for the next one.

## Pitfalls

- "It works on my machine" as the only evidence.
- Shipping regulated or legal content publicly without review.

## Verification

- Decision record lists gates, evidence and conditions for the next stage.

## Origin

Distilled from ship/no-go decisions for a legal-information web app, taken with a four-voice council after each content batch.
