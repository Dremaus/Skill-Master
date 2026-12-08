---
name: hypothesis-ledger-debugging
description: "Track debugging hypotheses with their status (open, supported, refuted), the evidence for each and the run that decided it, so the team does not circle back to refuted ideas or anchor on a favourite. Use when running multi-day investigations, when several agents test ideas in parallel, or when a conclusion was reversed and the report must explain why."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: debugging
---

# Keeping a hypothesis ledger while debugging

Write down what you believe, what would disprove it, and what the last run said.

## When to use

- An investigation spans many runs, sessions or people.

## Procedure

1. Create a ledger table: id, hypothesis, prediction if true, test, result, status, evidence link.
2. Before each run, note which hypotheses it can refute.
3. After each run, update statuses; never delete refuted rows.
4. When a favourite hypothesis keeps surviving weak tests, design a test that could kill it.
5. Summarise: confirmed cause, refuted alternatives, remaining unknowns, trade-offs of the fix.

## Pitfalls

- Calling a hypothesis confirmed because a fix seemed to help once.
- Silent reversals: reports that change conclusions without stating what was wrong.

## Verification

- The final report cites the ledger rows that support and refute the conclusion.

## Origin

Distilled from a long debugging effort on a GPU API translation layer running a console game on a laptop GPU, with test runs done in parallel by another model. Three hypotheses about an invalid GPU address were reversed in turn before the confirmed cause was found.
