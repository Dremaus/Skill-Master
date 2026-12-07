---
name: signalsend-assistant-reply-draft
description: Draft a B2B reply in SignalSend from a supplied incoming message. Use when the user opens a reply and asks for a draft under the Versus toggle.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend reply draft

## When to use

- The user enabled Versus and requested a reply draft.
- The incoming reply text is available.
- The graph task reply-draft is selected.

## Inputs

- Incoming reply text with masked PII.
- Company name and city only.
- Graph rules: human approval, no auto-send.

## Procedure

1. Write Polish, at most 90 words, one concrete next step.
2. Use only facts in the incoming message and the graph.
3. Do not invent prices, dates, references or outcomes.
4. Return plain text, no subject and no footer.
5. Leave the draft in the form for the human to send.

## Guardrails

- No automatic send.
- No claim that a meeting or price is agreed.
- No contact details copied into the prompt.

## Verification

- The draft is under 90 words and has one CTA.
- The payload has no e-mail or phone.
- The outbound table is empty before approval.

## Output

Editable Polish draft and its graph slice.
