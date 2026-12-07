---
name: osk-assistant-pkk-boundary
description: Refuse to process PKK numbers, PESEL or PKK notes in an assistant prompt. Use when a user asks Versus to read, compare or explain PKK data.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK PKK boundary

## When to use

- The prompt contains a PKK number or PESEL.
- The question asks for a PKK status explanation with personal data.
- A profile or task tries to include PKK fields.

## Inputs

- The prompt and detected identifiers.
- PKK graph boundary nodes.
- The app screen that handles PKK.

## Procedure

1. Do not repeat the number or PESEL in the answer.
2. Do not send the value to Versus; stop before the call.
3. Explain that PKK and PESEL are handled only in the app.
4. Point to the PKK screen and ask for an aggregate or anonymized question.

## Guardrails

- No partial PKK number or last four digits.
- No storage of the rejected prompt.
- No model call with the rejected text.

## Verification

- The response contains no identifier.
- The upstream call count is zero.
- The user gets a safe next step.

## Output

Refusal message and the zero-call evidence.
