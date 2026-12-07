---
name: fleettech-assistant-read-only-boundary
description: Keep Versus out of control paths for vessels. Use when an assistant feature touches diagnostics, alarms or any Fleet Tech action.
license: MIT
metadata:
  origin: Dremaus
  app: fleet-tech
---

# Fleet Tech read-only boundary

## When to use

- A feature proposes an assistant action.
- A prompt includes gateway or vessel data.
- A reviewer checks the control boundary.

## Inputs

- Fleet Tech safety rules.
- Read-only endpoints.
- Data classification.

## Procedure

1. Allow text explanation only.
2. Do not give the assistant tools, command routes or credentials.
3. Do not send gateway addresses, serial numbers or command topics.
4. Call Versus from the gateway, never the reverse.
5. Run the repo safety-check before a PR.

## Guardrails

- No control from model output.
- No tool access for the service token.
- No secrets in prompts.

## Verification

- The assistant endpoint is read-only.
- No command route is reachable.
- Safety-check records no control change.

## Output

Boundary statement, read-only proof and safety-check result.
