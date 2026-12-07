---
name: versus-structured-answer-contract
description: Define and validate a JSON answer with answer, citations, confidence and notices. Use when a product needs machine-readable output from Versus instead of free text.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus structured answer contract

## When to use

- A consumer needs cited answer fields.
- A profile enables structured responses.
- A free-text answer breaks rendering or validation.

## Inputs

- Profile schema and required fields.
- Allowed source ids.
- Consumer rendering rules.

## Procedure

1. Specify the JSON shape in the system prompt.
2. Require answer as non-empty text.
3. Require citations as a list of supplied ids.
4. Limit confidence to low, medium or high.
5. Allow a small notices list for limits.
6. Reject unknown fields only if the consumer cannot ignore them.

## Guardrails

- Do not accept markdown fences as the whole answer.
- Do not accept a missing answer field.
- Do not let the consumer guess citations from prose.

## Verification

- A valid JSON fixture passes.
- Missing answer and bad citations fail.
- The consumer renders answer and notices without HTML injection.

## Output

JSON contract, validation errors and one valid example.
