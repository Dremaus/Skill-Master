---
name: serwispro-assistant-product-explain
description: Explain what SerwisPro is and how its job desk works. Use when a user or author asks how SerwisPro handles jobs, work cards, quotes and invoices offline.
license: MIT
metadata:
  origin: Dremaus
  app: serwispro
---

# SerwisPro product explain

## When to use

- The explain-product task is selected.
- The question asks what SerwisPro does or where a feature lives.
- The graph has product and workflow nodes.

## Inputs

- Product graph slice.
- Current README or user guide facts.
- Offline and KSeF boundaries.

## Procedure

1. Answer from the graph and supplied product facts only.
2. Name the workflow: client, job, work card, quote, invoice.
3. State that the app works offline and KSeF is optional.
4. Point to the relevant screen or document id.
5. Say when a feature is out of scope.

## Guardrails

- No claim that KSeF submission is live.
- No invented integrations.
- No promise of cloud sync.

## Verification

- Every feature mentioned exists in the graph.
- Offline and KSeF statements match the repo.
- No unsupported feature is promised.

## Output

Short product explanation with screen or doc pointers.
