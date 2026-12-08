---
name: statute-reference-extraction
description: "Extract and normalise references such as \"art. 10 ust. 2 pkt 3\", \"§ 5\" and ranges from Polish legal text to build links or a relation graph between documents, regex-first with an evaluation set. Use when building cross-references between acts, templates and guides, a legal document graph, or when checking that every citation in an app points to an existing article. Includes an extractor."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Extracting statute references from Polish legal text

Most references follow a fixed grammar; parse them deterministically and measure on a sample.

## When to use

- Legal texts or templates must link to the articles they cite.
- A document graph needs edges from citations.

## Procedure

1. Run `node scripts/extract-refs.mjs file.txt` to list references as normalised keys (`art:10/ust:2/pkt:3`).
2. Resolve the act: references without an act name refer to the same act; "ustawy o X" or a known short name refers to another act.
3. Validate each reference against the corpus (does the article exist?) and list unresolved ones.
4. Build edges only for resolved references; keep confidence for heuristic act resolution.
5. Measure on a hand-labelled sample (precision/recall) before trusting the graph.

## Scripts

- `scripts/extract-refs.mjs`: extracts art./ust./pkt/lit./§ references, including ranges and lists, from Polish text and prints normalised keys.

## Pitfalls

- Text from PDFs with hyphenation and line breaks inside "art.\n10".
- Treating "art. 10-12" as one article.

## Verification

- Sample precision and recall reported; zero references to nonexistent articles in published content.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. A legal-information app built a relation graph between 20 acts, templates and guides.
