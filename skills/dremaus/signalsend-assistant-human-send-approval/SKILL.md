---
name: signalsend-assistant-human-send-approval
description: Keep every assistant draft behind human approval and existing quality gates. Use when reviewing reply or campaign assistant flows.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend human send approval

## When to use

- A draft could reach a lead.
- A workflow asks to automate follow-up.
- A test needs to prove no auto-send.

## Inputs

- Draft destination and existing send path.
- Approval UI and events.
- Quality gate.

## Procedure

1. Draft only; do not call SMTP, relay or launch.
2. Require the human to press send or add a variant.
3. Keep the existing suppression and unsubscribe checks.
4. Record approval without storing the draft text.
5. Test zero sends before approval.

## Guardrails

- No assistant-triggered email.
- No automatic campaign launch.
- No bypass of suppression.

## Verification

- Before approval, sent count is zero.
- After approval, exactly the existing send path runs.
- Suppression still blocks.

## Output

Approval state and the zero-send test evidence.
