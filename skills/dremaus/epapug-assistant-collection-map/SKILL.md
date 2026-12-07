---
name: epapug-assistant-collection-map
description: Know which ePapug collection answers which question. Use when a user asks for an act, letter template, procedure, commentary, case law, deadline or document type.
license: MIT
metadata:
  origin: Dremaus
  app: epapug
---

# ePapug collection map

## When to use

- The find-source task is selected.
- The question names a legal need.
- A collection choice is ambiguous.

## Inputs

- Graph collection nodes and their counts.
- Question intent.
- Citation rules.

## Procedure

1. Match the intent to one primary collection.
2. Use acts for article text, letters for templates, procedures for steps.
3. Use case law only as context, not as the statute.
4. Use the local vault only for the user's own matters, never as public law.
5. Return collection id and the next lookup.

## Guardrails

- No invented collection or count.
- No legal answer without a source id.
- No use of private matters as public sources.

## Verification

- The chosen collection exists in the graph.
- The answer names the collection id.
- A wrong-intent fixture routes to a safe request for clarification.

## Output

Collection id, reason and the next source lookup.
