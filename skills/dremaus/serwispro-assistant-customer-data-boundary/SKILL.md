---
name: serwispro-assistant-customer-data-boundary
description: Keep customer names, addresses, photos and signatures out of assistant prompts. Use when a note or job record could be sent to Versus.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro customer data boundary

## When to use

- A prompt includes a job record.
- A photo or signature exists.
- A privacy review asks what the assistant sees.

## Inputs

- Field list and sensitivity.
- Masking and removal policy.
- Graph boundary nodes.

## Procedure

1. Remove customer name, address, phone and e-mail.
2. Do not send photos, signatures or attachments.
3. Keep device type and work category only.
4. Mask any remaining identifiers in free text.
5. Test the payload for names and e-mail patterns.

## Guardrails

- No photo upload to Versus.
- No signature image.
- No customer identifier in logs.

## Verification

- Payload has no customer fields.
- A fixture with a name and e-mail is masked or rejected.
- The work description still passes.

## Output

Minimal payload and the removed-field list.
