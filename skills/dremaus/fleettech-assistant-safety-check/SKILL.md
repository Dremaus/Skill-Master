---
name: fleettech-assistant-safety-check
description: Run the Fleet Tech safety-check before any assistant PR. Use when a change touches the gateway, diagnostics, alarms, keys, tunnels or control routes.
license: MIT
metadata:
  origin: Dremaus
  app: fleet-tech
---

# Fleet Tech assistant safety check

## When to use

- An assistant PR is prepared for Fleet Tech.
- A change touches a security-relevant route.
- A reviewer asks whether safety rules were checked.

## Inputs

- Repo CLAUDE.md and safety-check skill.
- Change scope and affected routes.
- Owner decision and phone confirmation.

## Procedure

1. Read the security section and safety-check.
2. Classify the change: read-only UI or control path.
3. Stop if control, keys, tunnels or Cerbo change without an exception.
4. Record the exact exception and date when one applies.
5. Run the repo tests and guards.
6. Require a phone call to the owner before merge.

## Guardrails

- No safety guard weakened to pass CI.
- No control code added for an explain feature.
- No merge without the owner call.

## Verification

- The PR states the class and exception.
- Tests and guards pass.
- The owner call is recorded.

## Output

Safety-check result, exception reference and merge conditions.
