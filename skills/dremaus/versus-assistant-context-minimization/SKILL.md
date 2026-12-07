---
name: versus-assistant-context-minimization
description: Send the smallest useful context to Versus. Use when designing a prompt, reviewing a payload, or investigating an over-broad assistant request. Covers field allowlists and aggregate-first design.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus assistant context minimization

## When to use

- A prompt includes customer rows, notes or full records.
- A new assistant feature needs data from an application.
- A privacy review asks what leaves the application.

## Inputs

- Task definition and required output.
- Candidate fields and their sensitivity.
- Graph nodes that define the fields.

## Procedure

1. Write the answer the user needs without any data.
2. List the minimum fields that change the answer.
3. Replace records with counts, sums, ranges or categories.
4. Drop identifiers, contact details and free-text notes first.
5. Mask remaining personal patterns before the request.
6. Add a test that the payload has exactly the allowed keys.

## Guardrails

- No full table dumps and no attachments unless explicitly required.
- No data that the model cannot use for the task.
- No silent fallback to a broader payload when a field is missing.

## Verification

- The payload key set matches the allowlist.
- A fixture with names and e-mails produces no raw values.
- Disabling one field still leaves the task test passing or failing clearly.

## Output

Allowed field list, payload example and the rejected fields with reasons.
