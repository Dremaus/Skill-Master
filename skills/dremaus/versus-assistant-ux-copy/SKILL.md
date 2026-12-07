---
name: versus-assistant-ux-copy
description: Write short, honest assistant labels and privacy messages in Polish and English. Use when adding a toggle, button, empty state or error message for Versus.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus assistant UX copy

## When to use

- A new assistant screen or toggle is added.
- A privacy notice must say what leaves the app.
- A draft needs a label or an error state.

## Inputs

- Product language and audience.
- Data categories actually sent.
- Error states and limits.

## Procedure

1. Name the feature plainly, without hype.
2. Say what is sent and where in one sentence.
3. Say what is not sent and that the human decides.
4. Use one CTA per state and no fake urgency.
5. Translate PL and EN with the same meaning.
6. Test the copy with a person who did not build the feature.

## Guardrails

- No intelligent, revolutionary, seamless or AI-powered claims.
- No invented numbers or guarantees.
- No wording that implies automatic action.

## Verification

- PL and EN describe the same data flow.
- The disabled state has no assistant CTA.
- The message names the recipient when online.

## Output

Final PL and EN strings with the data-flow sentence.
