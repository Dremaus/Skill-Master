---
name: versus-citation-integrity
description: Validate citations against identifiers supplied in the request. Use when an assistant answers from sources, legal texts, procedures or product documents, and must not invent references.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus citation integrity

## When to use

- An answer cites a law, article, procedure or document id.
- A structured answer is enabled in the profile.
- A user reports a source that does not exist.

## Inputs

- Allowed source ids from the app graph or request.
- Model JSON with citations.
- Validation error codes.

## Procedure

1. Build the allowed id set before the call.
2. Require the model to return citations as a list of ids.
3. Reject any id outside the allowed set with invalid_citation.
4. Reject malformed JSON with invalid_response.
5. Do not repair citations silently or by asking the model again.
6. Show the source label to the human, not an invented title.

## Guardrails

- No citation from memory or from the model's general knowledge.
- No empty citation when the task requires one.
- No model-generated URL that was not supplied.

## Verification

- A known id passes.
- An unknown id returns 422.
- A duplicate id is rejected or deduplicated by policy.

## Output

Validated structured answer and the list of accepted ids.
