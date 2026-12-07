---
name: signalsend-assistant-unslop-gate
description: Apply the SignalSend copy gate to assistant output. Use when a draft is generated or edited, before it can enter a campaign.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend unslop gate

## When to use

- An assistant draft is shown for a campaign.
- A human edits the draft.
- A new banned phrase or rule is added.

## Inputs

- Draft subject and body.
- Banned phrases and validateCopy.
- Score threshold 90.

## Procedure

1. Run validateCopy on the exact subject and body.
2. Show the score and every finding.
3. Block insertion below the threshold.
4. Re-run after a human edit.
5. Keep the gate independent of the model.

## Guardrails

- No visual-only warning when the insert button works.
- No model self-assessment as a substitute for the gate.
- No silent cleanup of banned phrases.

## Verification

- Low score blocks insertion.
- The displayed findings match validateCopy.
- A clean edit can pass.

## Output

Score, findings and allow or block decision.
