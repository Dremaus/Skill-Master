---
name: signalsend-assistant-lead-context-minimization
description: Send only the lead context needed for a draft. Use when a prompt includes a company, reply or campaign and a privacy review asks what leaves SignalSend.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend lead context minimization

## When to use

- A prompt includes lead data.
- A new field is proposed for the assistant.
- A reviewer asks for the egress payload.

## Inputs

- Company name, city, segment and reply text.
- Contact fields and suppression state.
- Masking implementation.

## Procedure

1. Use company name, city and reply text only.
2. Exclude e-mail, phone, social links and contact names.
3. Mask any PII that remains in reply text.
4. Do not send the lead list or database ids.
5. Test the exact payload keys.

## Guardrails

- No e-mail in the prompt.
- No phone or address.
- No suppression details.

## Verification

- Payload has no @ and no phone pattern.
- Masked reply still makes sense.
- The draft quality test passes.

## Output

Allowed fields and a masked payload example.
