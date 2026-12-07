---
name: eskarbonka-assistant-rule-explain
description: Explain a tax or bookkeeping rule from public sources. Use when the explain-rule task is selected in eSkarbonka.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka rule explain

## When to use

- A user asks what a rule means.
- The graph has a tax-rule area and source ids.
- The answer needs a citation.

## Inputs

- Area id and source ids.
- Graph definitions.
- Year and version.

## Procedure

1. Explain in plain Polish with short sentences.
2. Cite only supplied source ids.
3. State the year the rule applies to.
4. Separate the rule from an example.
5. Keep the not-tax-advice notice.

## Guardrails

- No invented threshold, rate or deadline.
- No advice for a specific business.
- No source outside the public set.

## Verification

- Every number appears in a source.
- The year is explicit.
- The disclaimer is present.

## Output

Plain explanation with source ids and year.
