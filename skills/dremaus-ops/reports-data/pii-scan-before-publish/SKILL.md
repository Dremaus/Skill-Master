---
name: pii-scan-before-publish
description: "Scan CSV/JSON/text data for personal data before it goes into a public repository, a demo or a report: e-mails, phone numbers, Polish PESEL and NIP with checksum validation, IBANs, and free-text names, reporting counts per column without printing values. Use when publishing a dataset or seed file, preparing demo data, open-sourcing a repo, or when asked \"is there personal data in this file\". Includes a scanner."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# PII scan before publishing a dataset

Find PII by validated patterns, report where without copying it, and replace it with synthetic data.

## When to use

- Data leaves the private environment (public repo, demo, export).

## Procedure

1. Run `node scripts/pii-scan.mjs data/` - it reports file, column/field and count per type; values are never printed.
2. Validate checksums (PESEL, NIP, IBAN) to reduce false positives.
3. For free text, sample and review manually; patterns do not catch names.
4. Replace findings with synthetic values (example.com e-mails, reserved phone ranges, generated IDs that fail checksums).
5. Re-scan and record the result in the PR.

## Scripts

- `scripts/pii-scan.mjs`: scans CSV/JSON/text for e-mails, phone numbers, PESEL, NIP and IBAN (checksum-validated) and reports counts by file and column without values.

## Pitfalls

- Printing matches into CI logs, which are also public.
- Treating hashed e-mails as anonymous.

## Verification

- Scanner reports zero findings on the data being published.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. Public datasets and demo seeds were scanned before release.
