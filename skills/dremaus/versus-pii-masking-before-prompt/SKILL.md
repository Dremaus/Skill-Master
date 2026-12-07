---
name: versus-pii-masking-before-prompt
description: Mask personal data before a Versus request and verify the second layer. Use when a prompt may contain PESEL, NIP, REGON, IBAN, phone or e-mail, or when reviewing an egress payload.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus PII masking before prompt

## When to use

- A draft or summary includes customer text.
- A new integration sends free text to Versus.
- A security review asks for an egress sample.

## Inputs

- Raw text and its source field.
- Masking implementation and labels.
- Expected patterns for the product.

## Procedure

1. Mask IBAN first, then PESEL, NIP, REGON, phone and e-mail.
2. Validate checksums before replacing a number.
3. Use visible labels such as [PESEL] and [E-MAIL].
4. Mask again inside Versus as a second layer.
5. Assert that the raw value is absent from the request body.
6. Store only masked examples in tests and docs.

## Guardrails

- Never log the raw value or the masked-to-raw mapping.
- Never mask only the UI while sending raw text.
- Do not invent a checksum rule; use the shared implementation.

## Verification

- Each pattern has a positive and negative test.
- The request body has no raw PII.
- The label is present where masking occurred.

## Output

Masked payload excerpt and the list of covered patterns.
