---
name: ui-description-for-text-only-models
description: "Turn screens into precise text descriptions (layout, components, states, measurements, problems) so a text-only model or another agent without vision can implement or review UI changes. Use when delegating UI work to a model without image input, writing UX specs from screenshots, or when an agent must reproduce a layout it cannot see."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Describing UI for text-only models

Describe structure, sizes and states, not impressions.

## When to use

- A model or teammate cannot see the screenshots.

## Procedure

1. State the viewport and device (for example 390x844 phone, portrait).
2. Describe top to bottom: regions, components, their order, sizes (px or %), spacing, colours (tokens), typography.
3. List states: empty, loading, error, selected, disabled.
4. List problems with measurements ("label truncated at 120 px", "tile hidden behind sidebar by 48 px").
5. Give the acceptance criteria for the change in testable terms.
6. Attach DOM measurements from the browser when possible instead of estimates.

## Pitfalls

- Adjectives like "cleaner" or "modern" without measurable targets.
- Forgetting landscape vs portrait differences.

## Verification

- Another agent implements the change without asking what something looks like.

## Origin

Distilled from a UX workflow where UI changes were described in text for coding models without image input.
