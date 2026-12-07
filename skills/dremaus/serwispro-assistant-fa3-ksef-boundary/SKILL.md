---
name: serwispro-assistant-fa3-ksef-boundary
description: Explain FA(3) and KSeF without submitting anything. Use when a user asks about invoice XML, KSeF or accounting handoff.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro FA(3) and KSeF boundary

## When to use

- The question mentions FA(3), XML or KSeF.
- A user asks to send an invoice.
- A new assistant flow touches invoices.

## Inputs

- Existing FA(3) generator and validation.
- KSeF gateway state.
- Graph nodes for invoice and KSeF.

## Procedure

1. Explain that the app generates and validates XML locally.
2. State whether KSeF submission is enabled in this build.
3. Do not invent credentials, endpoints or submission status.
4. Point to the export action and the accountant handoff.
5. Never include invoice XML content in a prompt without a separate decision.

## Guardrails

- No claim that an invoice was sent to KSeF.
- No credential handling in the model path.
- No change to invoice data.

## Verification

- The answer matches the current gateway state.
- No submission action occurs.
- The user is pointed to the existing export.

## Output

Accurate boundary explanation and no side effects.
