---
name: versus-audit-without-content
description: Record assistant use without storing prompts or answers. Use when adding logging, auditing or usage reports for Versus integrations.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus audit without content

## When to use

- A product needs usage or cost reporting.
- A security review asks what is logged.
- A debug log contains a prompt or a document.

## Inputs

- Event fields and retention.
- Existing audit table.
- Data classification.

## Procedure

1. Log app id, profile, task, model, token counts, status and duration.
2. Do not log messages, source text, file names or draft text.
3. Store a month or task id only when it is not personal data.
4. Hash or omit user identifiers when possible.
5. Add a retention limit and a delete path.
6. Test the audit row has no content columns.

## Guardrails

- No prompt in application logs, including debug.
- No answer text in analytics.
- No secrets or tokens in audit.

## Verification

- Audit schema has no content field.
- A request with a canary text leaves no canary in logs.
- Usage totals match the number of calls.

## Output

Field list, retention and the no-content test result.
