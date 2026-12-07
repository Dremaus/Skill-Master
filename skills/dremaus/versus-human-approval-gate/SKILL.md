---
name: versus-human-approval-gate
description: Keep Versus output as a draft until a human approves it. Use when an assistant proposes a reply, variant, letter, work description or explanation that can influence an external action.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus human approval gate

## When to use

- The assistant produces text that could be sent to a customer.
- The assistant proposes a change to business data.
- A workflow asks whether the model can act automatically.

## Inputs

- Draft text and its destination.
- Existing approval UI and event model.
- Side effects that must wait.

## Procedure

1. Return the draft with a clear draft label.
2. Do not call send, publish, update or delete from the model path.
3. Require a separate human action for the side effect.
4. Record approval or rejection with actor and time, without the text.
5. Keep the draft editable before approval.
6. Test that the side-effect table is empty before approval.

## Guardrails

- No auto-send and no auto-merge.
- No hidden retry that performs the action.
- No approval default checked for the user.

## Verification

- A test calls the endpoint and asserts zero side effects.
- Approval creates exactly one event.
- Rejection leaves data unchanged.

## Output

Draft, approval state and the side-effect evidence.
