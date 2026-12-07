---
name: versus-cost-budget-per-app
description: Apply per-application request and token budgets. Use when an assistant could loop, when costs grow, or when adding a new app profile.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus cost budget per app

## When to use

- A new application profile is created.
- A retry or background loop can call Versus.
- A bill or token count grows unexpectedly.

## Inputs

- Profile rate limit and daily token budget.
- Usage table or counter.
- Alert threshold.

## Procedure

1. Set requests per minute and a daily token budget per app.
2. Check the budget before the model call.
3. Return 429 with a safe message when the limit is hit.
4. Record prompt and completion tokens without content.
5. Alert at 80 percent of the daily budget.
6. Test both rate and budget paths with a stub.

## Guardrails

- No unlimited service token.
- No client-side budget override.
- No retry after 429 without backoff and a cap.

## Verification

- A rate test returns 429.
- A budget test returns 429 before the upstream call.
- Usage rows contain counts, not text.

## Output

Limit values, budget calculation and the 429 evidence.
