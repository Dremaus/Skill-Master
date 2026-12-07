---
name: domain-purchase-decision
description: "Pick a TLD and registrar for a small project with verified prices (first year, renewal, transfer, VAT net/gross), DNS compatibility with the planned CDN or tunnel, and ownership in the right name. Use when \"which domain should I buy\", \".pl or .com\", comparing registrars, or before buying a domain for a home server or portfolio."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Choosing a domain and registrar

Compare renewal, not promo, prices from official pages, and check the DNS plan before paying.

## When to use

- A project needs a new domain.
- The user asks which registrar is cheapest or safest.

## Procedure

1. Collect from official price pages: first-year, renewal, transfer, late/reactivation fees, and whether prices are net or gross (add VAT where needed). Quote the URL for each number.
2. Check the DNS plan: if the CDN/tunnel requires the domain to use its nameservers, confirm the registrar allows custom NS; some CDNs cannot register certain ccTLDs.
3. Register in the owner name (individual or company) that should own it; enable registrar lock and 2FA.
4. Prefer the local ccTLD for a local-language audience if renewal is reasonable; avoid domains that look like other brands.
5. Record expiry and auto-renew settings.
6. If you cannot browse right now, still deliver the comparison table with first-year and renewal columns, mark every price as to-verify and name the official price page where each number must be checked; never present remembered prices as current.

## Pitfalls

- Promo first-year prices with expensive renewals.
- Mixing net and gross prices in one comparison.
- Registering a domain that contains a name the project is not allowed to use.

## Verification

- A comparison table with sources and VAT status.
- Nameservers set as planned after purchase.

## Origin

Distilled from a domain choice for a home server portfolio, decided after a council and official price-page checks.
