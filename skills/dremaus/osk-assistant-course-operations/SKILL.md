---
name: osk-assistant-course-operations
description: Explain course operations from counts and hours. Use when the owner asks about active students, lessons, no-shows or instructor and vehicle usage.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK course operations

## When to use

- The question mentions kursanci, jazdy, instruktorzy or pojazdy.
- The aggregate payload has counts and hours.
- The graph selected entity and metric nodes.

## Inputs

- Active counts, completed lessons, no-shows and taught hours.
- Month boundaries.
- Definitions of completed and no_show.

## Procedure

1. Report counts and hours exactly as supplied.
2. Use the graph definition of completed, no_show and active.
3. Point to a single operational check for the next week.
4. Do not name a person or a vehicle.
5. Do not infer capacity without capacity hours.

## Guardrails

- No ranking of instructors or students.
- No assumption that no-show means a specific person.
- No schedule advice without capacity data.

## Verification

- The answer uses completed and no_show correctly.
- No names appear.
- A missing capacity field produces a limitation.

## Output

Operations summary with counts, hours and one follow-up check.
