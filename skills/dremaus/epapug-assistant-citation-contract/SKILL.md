---
name: epapug-assistant-citation-contract
description: Apply the ePapug citation rules in assistant output. Use when an answer cites an act, article, judgment, template or commentary.
license: MIT
metadata:
  origin: Dremaus
  app: epapug
---

# ePapug citation contract

## When to use

- The answer includes a legal claim.
- A structured profile is enabled.
- A reviewer asks whether a citation is real.

## Inputs

- Allowed source ids.
- Citation style.
- Structured answer schema.

## Procedure

1. Cite the source id and the exact article or template.
2. Do not cite a commentary as the act itself.
3. Mark case law as context.
4. Reject an id not supplied.
5. Keep a visible disclaimer that this is information, not legal advice.

## Guardrails

- No invented judgment or article.
- No bare URL as a citation.
- No legal conclusion without a source.

## Verification

- Every citation is in the allowed set.
- Unknown id fails validation.
- The disclaimer is present.

## Output

Cited answer and the citation validation result.
