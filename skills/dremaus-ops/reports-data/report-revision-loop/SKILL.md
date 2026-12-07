---
name: report-revision-loop
description: "Apply rounds of owner corrections to a technical report consistently: numbered change requests, global replacements of corrected facts, removing whole topics everywhere, renaming entities, and a changelog, without reintroducing removed content. Use when the owner sends a list like \"1. remove X 2. correct Y 3. rename Z\", says \"popraw w całym raporcie\", or after several revision rounds when facts drift."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Revising a report on owner feedback

Treat each correction as a rule applied to the whole document, and keep a list of rules.

## When to use

- A report goes through several feedback rounds.
- A corrected fact appears in many places (summary, tables, charts).

## Procedure

1. Copy the owner's numbered list into a rules file: remove, replace, rename, add, with the exact wording.
2. For each rule, search the whole document (text, tables, chart labels, captions, other language versions).
3. Apply facts from the owner as facts (for example the real heater power or who started a generator), and remove conclusions that depended on the old fact.
4. Rename entities everywhere (titles, file names, alt text).
5. Keep removed topics removed in later rounds: re-check the rules list before each new version.
6. Add a short changelog for the owner listing what changed per rule.

## Pitfalls

- Fixing the summary but not the tables or charts.
- Numbered lists rendering as "1." for every item after conversion.
- Reintroducing a removed section when regenerating from an old template.

## Verification

- A search for each removed term returns nothing.
- Each rule has a changelog line.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. A load-test report went through many rounds (heater power, who started which generator, removed system references, renamed vessel).
