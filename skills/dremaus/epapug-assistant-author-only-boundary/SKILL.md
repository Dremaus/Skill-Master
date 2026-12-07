---
name: epapug-assistant-author-only-boundary
description: Keep AI out of the end-user experience in ePapug. Use when a feature proposes a user-facing assistant, chat or generated answer.
license: MIT
metadata:
  origin: Dremaus
  app: epapug
---

# ePapug author-only boundary

## When to use

- A new ePapug screen would show AI output.
- A user asks for a chatbot.
- A reviewer checks the AI boundary.

## Inputs

- Product decision and current UI.
- Author tooling surface.
- Data classification.

## Procedure

1. Keep model use in author tooling, not the public SPA.
2. Do not add a chat widget or AI badge for users.
3. Keep generated text in review, not published automatically.
4. If a user-facing feature is requested, stop and ask the owner.
5. Test that the SPA bundle has no runtime model call.

## Guardrails

- No user-visible AI without a new owner decision.
- No automatic publication.
- No model key in the frontend.

## Verification

- The SPA has no assistant endpoint.
- Author output requires review.
- The boundary is documented.

## Output

Boundary statement and the no-runtime-call evidence.
