---
name: osk-assistant-document-deadlines
description: Explain document and deadline counts without exposing document details. Use when the owner asks about OC, inspections, licences or expiring documents.
license: MIT
metadata:
  origin: Dremaus
  app: osk-control
---

# OSK document deadlines

## When to use

- The question mentions terminy, dokumenty, OC or przegląd.
- The data has alert counts, not document contents.
- The graph selected document and alert nodes.

## Inputs

- Expired, within 1, 7, 14 and 30 day counts.
- Document type labels if supplied.
- Graph rule that medical details are out of scope.

## Procedure

1. Report counts by bucket exactly as supplied.
2. Explain that the app stores dates and types, not diagnoses or scans.
3. Recommend opening the document list for details.
4. Never infer a medical condition or a person.

## Guardrails

- No document numbers or owner names.
- No medical interpretation.
- No claim that a document is valid beyond the stored date.

## Verification

- Counts match the payload.
- No medical terms appear.
- The answer points to the app screen for details.

## Output

Deadline summary with buckets and the app-screen pointer.
