---
name: versus-opt-in-toggle-enforcement
description: Enforce a per-user assistant toggle on the server, default off. Use when adding an assistant feature, reviewing privacy, or testing the disabled path.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus opt-in toggle enforcement

## When to use

- A product adds an assistant feature.
- A privacy review asks for consent.
- A feature appears even though the user did not enable it.

## Inputs

- User settings storage and scope.
- Backend route or service that calls Versus.
- Admin block policy.

## Procedure

1. Store enabled as false for every new and existing user.
2. Check the setting in the backend before any call.
3. Return 403 and zero upstream requests when disabled.
4. Let the user disable at any time and apply it immediately.
5. Let an admin block the feature, never enable it for a user.
6. Test API directly, not only the button visibility.

## Guardrails

- No pre-checked toggle.
- No enabling by role or by migration.
- No cached result that bypasses the check.

## Verification

- Disabled route returns 403.
- Upstream stub counter stays zero.
- Enabling one user does not enable another.

## Output

Toggle storage, backend check and the zero-call test result.
