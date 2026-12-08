---
name: fact-confidence-labeling
description: "Label every factual statement in a technical report with its confidence and source: directly from the source (W), inferred (Ś) or no data (N), with the page or log reference, and check reports for unlabelled facts. Use when the owner asks for a scale like \"W/Ś/N\", \"do not guess\", \"every fact with source page\", or when a report mixes measurements and assumptions. Includes a checker."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Labelling facts by confidence

Readers must see which sentences are evidence and which are your reasoning.

## When to use

- Reports that will be used for decisions or sent to third parties.
- Analyses based on partial data.

## Procedure

1. Define the scale in the report header: W = stated directly in the source, Ś = inference (give the reasoning), N = no data.
2. Tag each fact line, e.g. `- PORT generator 19 kW [W, p. 112]` or `[Ś: same breaker family as p. 40]` or `[N]`.
3. Never upgrade an inference to W in a later revision without new evidence.
4. Run `node scripts/check-confidence-tags.mjs report.md --section Facts` to list bullet lines without a tag.
5. Collect all N items in an "Open questions" list for the owner.

## Scripts

- `scripts/check-confidence-tags.mjs`: lists bullet lines in a Markdown section that lack a [W ...], [Ś ...] or [N] confidence tag.

## Pitfalls

- Mixing measured values with assumed nominal values in one sentence.
- Dropping tags when converting the report to a client-friendly version; keep an internal tagged copy.

## Verification

- Checker reports zero untagged fact lines.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback.
