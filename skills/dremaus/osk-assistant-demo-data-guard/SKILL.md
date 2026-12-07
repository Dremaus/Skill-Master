---
name: osk-assistant-demo-data-guard
description: Recognize demo records and avoid presenting them as real business advice. Use when the app runs with DEMO profiles, example.test e-mails or temporary data.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK demo data guard

## When to use

- The data contains DEMO- identifiers or example.test addresses.
- A public demo asks for a summary.
- A screenshot or sample answer is prepared.

## Inputs

- Demo markers and environment flag.
- Aggregate payload.
- Graph notice node.

## Procedure

1. Detect demo markers before building the prompt.
2. Add a visible demo notice to the answer.
3. Do not present demo numbers as a real school result.
4. Keep the same privacy rules as production.
5. Do not use demo output to justify a business decision.

## Guardrails

- No claim that demo data is real.
- No real names in demo fixtures.
- No production token for a public demo.

## Verification

- The answer contains a demo notice.
- Demo markers are not treated as customer identifiers.
- A production fixture has no demo notice.

## Output

Answer with a demo notice and the marker evidence.
