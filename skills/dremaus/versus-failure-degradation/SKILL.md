---
name: versus-failure-degradation
description: Keep the host application working when Versus returns 401, 403, 429, 5xx or times out. Use when adding an assistant call, handling errors, or testing offline behaviour.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus failure degradation

## When to use

- A new assistant call is added to a product.
- A review asks what happens when Versus is down.
- A user reports a broken screen after an AI error.

## Inputs

- Call site and timeout.
- User-visible error states.
- Existing feature switch.

## Procedure

1. Use a short timeout and one retry only before any streamed byte.
2. Map 401 and 403 to a hidden or disabled feature, not a crash.
3. Map 429 to a calm message and keep the host flow available.
4. Map 5xx and timeouts to unavailable, never to a fake success.
5. Log status and app id only, no prompt text.
6. Test the host action still completes without Versus.

## Guardrails

- No stack trace in the UI or API response.
- No infinite retry loop.
- No blocking page load on the assistant.

## Verification

- Each error code has a test.
- The host endpoint returns a valid response when Versus is absent.
- The UI hides the feature or shows one message.

## Output

Error matrix, user-facing state and the degraded-path test result.
