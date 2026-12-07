---
name: serwispro-assistant-work-description
description: Turn a technician note into a clean work-card description without customer data. Use when a user dictates or writes a job note and asks for a tidy description.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro work description

## When to use

- The draft-work-description task is selected.
- A technician note is available.
- The user wants a professional description.

## Inputs

- Technician note with customer data removed or masked.
- Device type and work category if supplied.
- Graph rules for customer data and money.

## Procedure

1. Rewrite as short factual sentences in Polish.
2. Keep the work performed and the result.
3. Remove names, addresses, phone and e-mail.
4. Do not add parts, prices or diagnosis not supplied.
5. Leave amounts to the app fields.
6. Return one draft paragraph or bullet list.

## Guardrails

- No customer identifiers.
- No invented parts or labour time.
- No invoice or VAT calculation.

## Verification

- The draft has no PII.
- Every part mentioned was in the note.
- The draft is editable in the work card.

## Output

Editable work description and the removed-data note.
