---
name: datasheet-fact-verification
description: "Confirm technical facts (battery chemistry, voltage limits, charge parameters, device capabilities) from manufacturer documents instead of inferring them from nominal values or memory, quoting URL and section, and handling blocked sites honestly. Use when the user doubts a technical assumption (\"is it LiFePO4 or NMC?\"), when a report depends on a limit value, or before writing charging thresholds into code."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Verifying equipment facts from manufacturer sources

Nominal numbers suggest; datasheets decide. Quote what you found and where.

## When to use

- A value or type drives a conclusion, an e-mail or code thresholds.
- Different sources disagree.

## Procedure

1. Identify the exact model/part number from the installation (label, drawing, device menu).
2. Search manufacturer sites and their document downloads first; then distributor datasheets.
3. Quote the value with URL, document title and page/section; note the document date or revision.
4. If a site blocks automated access, do not bypass it; use another official copy or mark the value unverified.
5. Correct earlier statements everywhere they were used (report, e-mail, notes) and tell the owner what changed.

## Pitfalls

- Inferring chemistry from 25.6 V vs 25.9 V nominal.
- Using a value for a different capacity variant of the same series.

## Verification

- Each key value has a source line; unverified ones are labelled as such.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. A battery bank was first assumed LiFePO4 from its nominal voltage; the owner doubted it and manufacturer documents showed NMC.
