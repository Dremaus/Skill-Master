---
name: eskarbonka-assistant-calculator-explain
description: Explain a calculator result without recomputing it. Use when the explain-result task is selected and the app already computed the value.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka calculator explain

## When to use

- A calculator result is on screen.
- The user asks what the result means.
- The graph has calculator inputs and outputs.

## Inputs

- Inputs, result and formula id.
- Graph definitions.
- Source ids for the rule.

## Procedure

1. Restate the inputs and the app result.
2. Explain the formula in words, not with new arithmetic.
3. Name the source for the rule.
4. Say what the result does not include.
5. Do not change the result or suggest a different one.

## Guardrails

- No new calculation.
- No hidden assumption about the user's business.
- No result without inputs.

## Verification

- The restated result matches the app.
- No arithmetic beyond the supplied formula.
- Missing inputs produce a limitation.

## Output

Explanation of the result, inputs and exclusions.
