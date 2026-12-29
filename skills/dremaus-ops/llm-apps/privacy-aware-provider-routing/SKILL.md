---
name: privacy-aware-provider-routing
description: "Keep LLM provider routing and model pickers consistent with a data-privacy rule (only providers that do not train on user data may see mail, calendar or health data) and with a free-only mode, from one server-side allowed list; diagnose the case where free and privacy-allowed sets do not intersect. Use when a free mode asks for paid consent after reading private data, when users can pick a model that later fails with a privacy error, or when adding a no-training filter to a router."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: llm-apps
---

# Privacy aware provider routing

## When to use

- A free or default mode works for plain chat but fails after a tool returns private data.
- Logs show a consent or blocked error although free providers are configured.
- You add a privacy filter (no-training providers only) to a router that already has a free-only filter.
- A feature reads protected data and a policy limits which providers may see it.
- Users pick a model manually and get an error only after saving it.
- The same picker is reused by several features with different rules.

## Procedure

1. Reproduce with one request that reads protected data in the free mode; capture the error code and the candidate list after each filter.
2. Write down the two sets explicitly: providers the router treats as free, and providers allowed for the protected data. Compute their intersection for the account.
3. Check how "free" is decided. A provider may offer a free tier without the router knowing the account is on it; a catalog flag such as `free: true` usually means "has a free option", not "this key is free".
4. Confirm the account's real plan on the provider's billing page (read only). Free plan without a card is free; pay-as-you-go credit balance is paid.
5. Fix with an explicit per-account flag ("I am on the free plan of this provider"), offered only for providers that have a free tier, stored with the provider settings and honoured by the free-pair check. Do not hardcode the provider as free for everyone.
6. Add a regression test: protected data + free mode + flagged provider -> no consent error; without the flag -> the old consent error.
7. Model picker: keep the policy in one place on the server (a set of allowed providers) and expose it in the feature's settings response.
8. Pass the allowed list from the feature panel into the shared picker as a context parameter; the picker filters options and hides the automatic choice when the feature has its own fallback.
9. Fail closed: if the list is missing, show nothing for that feature rather than everything.
10. Keep the server-side check too; the UI filter is convenience, not enforcement.
11. Test the filter function, the wiring (panel passes the list, picker applies it) and the API field.

## Pitfalls

- Treating a provider as free globally because one account is on its free tier charges other accounts without consent.
- Loosening the privacy filter to make the free mode work.
- Running a large prompt test while the deadlock exists: every case fails the same way and burns rate limits.
- Duplicating the provider list in the client, which drifts from the server policy.
- Filtering by display name instead of provider id; case differences break matching.
- Changing the global picker behaviour for features without restrictions.
- Treating the free-plan flag as a privacy statement: free and no-training are separate properties. The privacy list is set from the provider's terms by a human, and an unknown provider stays blocked.

## Verification

- The intersection of free and privacy-allowed providers is non-empty for the test account.
- The new test fails before the fix and passes after it.
- The feature's picker lists only allowed providers; other features still list all models.
- Saving a disallowed model through the API is still rejected.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
