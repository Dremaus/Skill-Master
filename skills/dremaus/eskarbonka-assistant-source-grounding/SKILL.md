---
name: eskarbonka-assistant-source-grounding
description: Ground each eSkarbonka claim in a public source id. Use when a rule, rate, deadline or interpretation is described.
license: MIT
metadata:
  origin: Dremaus
  app: eskarbonka
---

# eSkarbonka source grounding

## When to use

- The answer contains a rule or number.
- A source id is available.
- A reviewer asks for the basis.

## Inputs

- Source ids and labels.
- Graph source nodes.
- Citation rules.

## Procedure

1. Attach the source id to each claim.
2. Use public sources only.
3. Distinguish a source from an interpretation.
4. Mark a missing source as unknown.
5. Do not use the user's private notes as a public source.

## Guardrails

- No bare assertion without a source.
- No paywalled or private source.
- No source id invented.

## Verification

- Every claim has an id or an unknown marker.
- The id exists in the registry.
- The answer is honest about gaps.

## Output

Claim, source id and confidence marker.
