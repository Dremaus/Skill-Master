---
name: versus-incident-response-assistant
description: Respond when an assistant leaks data, invents a source or sends the wrong content. Use when an incident is suspected in an integration.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus assistant incident response

## When to use

- A user reports an assistant answer with private data.
- A citation cannot be found.
- A draft was sent without approval.

## Inputs

- Incident time, app, task and token id.
- Affected records and recipients.
- Audit and usage logs.

## Procedure

1. Disable the per-user or app toggle first.
2. Revoke the service token and rotate it.
3. Preserve audit and usage metadata without copying content.
4. Identify the graph task, profile and model used.
5. Notify the owner with facts and uncertainty separated.
6. Add a regression fixture and a gate before re-enabling.

## Guardrails

- Do not delete logs before preserving evidence.
- Do not send a new prompt to reproduce on real data.
- Do not re-enable until the failing case passes.

## Verification

- Token revocation is confirmed.
- The failing fixture reproduces the issue.
- The post-incident report lists affected scope.

## Output

Timeline, impact, root cause, fix and re-enable conditions.
