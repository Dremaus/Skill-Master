---
name: signalsend-assistant-intent-rules-boundary
description: Keep reply intent and unsubscribe detection in deterministic rules, not in the model. Use when an assistant is proposed to classify replies or detect opt-out.
license: MIT
metadata:
  origin: Dremaus
  app: signalsend
---

# SignalSend intent rules boundary

## When to use

- A feature asks the model to label intent.
- A reply contains an opt-out phrase.
- A test checks unsubscribe handling.

## Inputs

- Existing rule classifier.
- Reply text.
- Suppression rules.

## Procedure

1. Run the rules before any model call.
2. Let the model draft text only after rules classify.
3. Never override a rule-detected unsubscribe with a model label.
4. Keep the model label out of the send decision.
5. Test an ambiguous reply and a clear opt-out.

## Guardrails

- No model-only unsubscribe decision.
- No suppression removal by assistant.
- No intent label that changes sending automatically.

## Verification

- Clear opt-out is suppressed by rules.
- Model output cannot un-suppress.
- Ambiguous cases stay for a human.

## Output

Rule result, model role and the suppression test.
