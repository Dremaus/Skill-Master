---
name: serwispro-assistant-money-rules
description: Keep amounts, VAT and totals in code, not in the model. Use when a question involves prices, quotes, invoices or FA(3) values.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro money rules

## When to use

- The answer would contain a price, VAT or total.
- A quote or invoice is discussed.
- A user asks the model to calculate.

## Inputs

- Existing domain money functions.
- Line items and VAT basis points.
- Graph nodes for money rules.

## Procedure

1. Do not compute amounts in the model.
2. Use app-computed values and show their fields.
3. Explain rounding and grosz representation at a high level.
4. Point to the quote or invoice screen for changes.
5. Reject a request to invent a price or discount.

## Guardrails

- No arithmetic in the answer that changes a total.
- No VAT rate from memory.
- No promise that a price is final.

## Verification

- The answer cites app-computed fields.
- A missing amount produces a limitation.
- No model-generated total appears.

## Output

Explanation with app-computed fields and no new totals.
