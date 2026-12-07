---
name: eskarbonka-assistant-local-first-boundary
description: Preserve the local-first design when adding an assistant. Use when a feature proposes a server, account or background sync.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka local-first boundary

## When to use

- An assistant needs a server intermediary.
- A feature proposes cloud storage.
- A user has no account.

## Inputs

- Current local storage.
- Data categories.
- Intermediary proposal.

## Procedure

1. Keep user data local unless the owner explicitly approves a server.
2. Send only the minimum request to Versus if enabled.
3. Do not create an account requirement.
4. Make the feature opt-in and off by default.
5. Test the app with no network.

## Guardrails

- No silent upload of the local database.
- No third-party analytics with content.
- No assistant without consent.

## Verification

- Local features work offline.
- No request before opt-in.
- The data flow is documented.

## Output

Local-first statement, data flow and offline test.
