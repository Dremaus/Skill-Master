---
name: eskarbonka-assistant-tax-disclaimer
description: Attach the not-tax-advice boundary to eSkarbonka output. Use when an answer could be read as tax advice.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka tax disclaimer

## When to use

- The answer mentions tax, VAT, PIT or deadlines.
- A user asks what they should do.
- A publication is prepared.

## Inputs

- Current disclaimer.
- Source dates.
- Audience.

## Procedure

1. State that the text is information, not tax advice.
2. Show the source date and year.
3. Recommend a qualified adviser for a specific case.
4. Do not soften the disclaimer with marketing.
5. Keep it visible near the answer.

## Guardrails

- No guarantee of correctness.
- No advice on evasion or aggressive optimization.
- No hidden disclaimer.

## Verification

- Disclaimer is present.
- Source date is present.
- Specific-case advice is refused.

## Output

Answer with disclaimer and source date.
