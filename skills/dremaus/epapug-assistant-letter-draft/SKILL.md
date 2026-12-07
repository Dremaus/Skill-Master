---
name: epapug-assistant-letter-draft
description: Draft a letter from an ePapug template with placeholders for the author to fill. Use when the draft-letter task is selected.
license: MIT
metadata:
  origin: Dremaus
  app: epapug
---

# ePapug letter draft

## When to use

- A template id is chosen.
- The user asks for a letter draft.
- The author will review the text.

## Inputs

- Template id and required fields.
- Graph path from template to fields.
- Citation rules.

## Procedure

1. Use the template structure and required fields.
2. Leave personal and case-specific fields as clear placeholders.
3. Cite the legal basis from supplied ids only.
4. Do not invent facts, dates, amounts or case numbers.
5. Mark the result as a draft for the author.

## Guardrails

- No automatic filing or sending.
- No filled personal data.
- No legal advice presented as final.

## Verification

- All template fields appear as fields or placeholders.
- Citations are valid.
- The draft is clearly marked.

## Output

Letter draft with placeholders, citations and review note.
