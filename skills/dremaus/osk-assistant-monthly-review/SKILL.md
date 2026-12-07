---
name: osk-assistant-monthly-review
description: Explain one month of a driving school from aggregates and a domain graph. Use when the OSK owner asks for a monthly summary or the monthly-review task is selected.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK monthly review

## When to use

- The owner enabled Versus and asks for a month review.
- The monthly-review graph task is selected.
- There are no rows, only aggregates.

## Inputs

- Fourteen aggregate fields: lessons, no-shows, hours, revenue, costs, margin, counts.
- Graph nodes: metrics, margin concept and rules.
- Month label.

## Procedure

1. Use the exact aggregate values and their definitions from the graph.
2. Write 3 to 5 sentences: result, one risk, one next check.
3. Do not infer reasons that are not in the numbers.
4. Do not add names, students, instructors or vehicles.
5. State that it is a draft and the owner decides.
6. Keep the answer under 1200 characters.

## Guardrails

- No invented causes or benchmarks.
- No comparison with another school or month unless supplied.
- No advice outside the graph nodes.

## Verification

- Every number in the answer appears in the payload.
- No PII pattern is present.
- The graph slice contains metric:margin and rule:no-pii.

## Output

Short Polish draft plus the aggregate fields used.
