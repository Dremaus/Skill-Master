---
name: serwispro-assistant-offline-boundary
description: Protect the offline-first promise when an assistant is enabled. Use when adding network calls, settings or a first-run flow to SerwisPro.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro offline boundary

## When to use

- An assistant call is proposed in the desktop app.
- A user has no internet connection.
- A settings screen offers an online feature.

## Inputs

- Current offline behaviour.
- Per-user toggle and token storage.
- Failure and timeout states.

## Procedure

1. Keep all core workflows offline.
2. Make the assistant opt-in and off by default.
3. Check connectivity only when the user asks.
4. Fail closed with a short message and keep the job desk usable.
5. Do not block startup on a network call.
6. Test the app with the network unavailable.

## Guardrails

- No background sync of customer data.
- No mandatory account or cloud.
- No silent retry that sends data later.

## Verification

- Job, work card and invoice work offline.
- Assistant failure does not block the app.
- No request is sent before opt-in.

## Output

Offline test result, toggle state and failure message.
