---
name: osk-assistant-margin-explanation
description: Explain what changed in margin using only the supplied aggregates. Use when the owner asks why margin is low or high and the data has revenue, instructor cost and vehicle cost.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK margin explanation

## When to use

- The question mentions margin, rentowność or koszty.
- The graph selected margin concept nodes.
- The aggregates contain revenue and both cost lines.

## Inputs

- Revenue, instructor cost, vehicle cost, margin and margin percent.
- Taught hours and lesson count.
- Graph definitions for margin and utilization.

## Procedure

1. Show the arithmetic relationship in words, not a new calculation.
2. Name which cost line is large relative to revenue only if supplied.
3. Distinguish missing explanation from a known cause.
4. Suggest one data check, not a business decision.
5. Avoid comparing months that are not in the payload.

## Guardrails

- No invented fixed costs, rates or taxes.
- No statement that a cost is high without the number.
- No recommendation to raise prices without owner context.

## Verification

- The explanation uses only supplied fields.
- The margin definition matches the graph node.
- A payload without cost lines returns a limitation, not a guess.

## Output

Explanation of the margin relationship and the missing-data note.
