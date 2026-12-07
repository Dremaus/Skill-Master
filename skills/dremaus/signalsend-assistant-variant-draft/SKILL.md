---
name: signalsend-assistant-variant-draft
description: Draft one campaign e-mail variant in SignalSend and pass it through the unslop gate. Use when the user asks for a variant proposal on a campaign.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend variant draft

## When to use

- The variant-draft task is selected.
- The campaign has app, segment, city and country.
- The unslop gate is available.

## Inputs

- Campaign brief with no lead personal data.
- Graph nodes for variant, gate and approval.
- validateCopy implementation.

## Procedure

1. Produce JSON with subject and body only.
2. Keep body at or below 130 words and one question.
3. Run the existing validateCopy and require score 90 or higher.
4. Reject the draft with findings if the score is lower.
5. Show the draft; insert only after a human clicks add.

## Guardrails

- No invented metrics, clients or urgency.
- No automatic campaign launch.
- No bypass of the unslop gate.

## Verification

- A clean draft scores 90 or higher.
- A banned phrase is rejected with findings.
- No variant is inserted before approval.

## Output

JSON draft, unslop score and findings when rejected.
