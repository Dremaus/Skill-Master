---
name: eskarbonka-assistant-yearly-rules
description: Keep year-specific tax rules separate. Use when a rate, threshold or deadline depends on the tax year.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka yearly rules

## When to use

- The answer includes a year-specific value.
- The user changes the year.
- A rule was updated.

## Inputs

- Rule year and source version.
- Graph rule node.
- Calculator version.

## Procedure

1. Read the year from the request or the app state.
2. Use only the rule version for that year.
3. Label the year in the answer.
4. Refuse to mix years in one calculation.
5. Point to the year selector when it is missing.

## Guardrails

- No assumption that last year's threshold applies.
- No cross-year comparison without both versions.
- No undated rate.

## Verification

- The answer states the year.
- The source matches the year.
- A missing year produces a clarification.

## Output

Answer with year, source version and calculator version.
