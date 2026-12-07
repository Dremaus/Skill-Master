---
name: versus-service-token-boundary
description: Use a scoped service token for an application and keep device access separate. Use when adding an integration, reviewing a token, or responding to a leak concern.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus service token boundary

## When to use

- An application backend calls Versus.
- A token is proposed for a browser or APK.
- A new endpoint needs a scope decision.

## Inputs

- Application id and required capabilities.
- Current token scopes and profile.
- Endpoint allowlist.

## Procedure

1. Create a service token with chat, extract or stt only as needed.
2. Bind it to one app profile; never share a device token.
3. Deny files, memory, agent, GitHub and history for service tokens.
4. Store the token only in server environment or a secret store.
5. Rotate on leak and revoke the old token.
6. Test every sensitive path returns 403 before the model call.

## Guardrails

- No token in the frontend bundle, APK, URL or logs.
- No full owner token for an integration.
- No wildcard scope.

## Verification

- A service token gets 403 on files, agent and history.
- A device token still works for its own scopes.
- Revocation takes effect without restart.

## Output

Token kind, scopes, profile and the 403 test list.
