---
name: epapug-assistant-legal-disclaimer
description: Add the correct informational disclaimer to ePapug assistant output. Use when an author drafts legal text or cites a rule.
license: MIT
metadata:
  origin: Dremaus
  app: epapug
---

# ePapug legal disclaimer

## When to use

- The output contains legal information.
- A draft could be read as advice.
- A publication is prepared.

## Inputs

- Current disclaimer text.
- Audience.
- Source ids.

## Procedure

1. State that the text is information, not legal advice.
2. Name the source and the date of the law where supplied.
3. Mark uncertain or missing sources explicitly.
4. Keep the disclaimer visible, not in a collapsed footer.
5. Do not claim a lawyer reviewed the text.

## Guardrails

- No guarantee of legal correctness.
- No hidden disclaimer.
- No advice for a specific case without a human lawyer.

## Verification

- The disclaimer is present.
- The source date is shown when known.
- Uncertainty is explicit.

## Output

Text with disclaimer and source date.
