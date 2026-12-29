---
name: competitor-matrix-sourcing
description: "Build a product-by-feature competitor matrix where every non-unknown cell has a source, at least five sources per feature, user opinions from public reviews, and an honest unknown instead of a guess; split large matrices into batches and detect padded rows. Use when asked to compare a product with 50+ competitors, to rate features with sources, or when a delivered matrix looks complete but most cells are unknown."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Competitor matrix sourcing

## When to use

- A request names a large number of competitors and a minimum number of sources per feature.
- Search APIs are blocked or out of credit.
- An earlier pass returned a full-looking matrix with only a few rows researched.

## Procedure

1. Fix the product list and the feature list first; store them in a machine-readable file.
2. Split products into batches of about ten; one session or step per batch so context stays small.
3. For each cell use official pages (pricing, help centre, docs, download, security). If search is unavailable, fetch known official URLs directly.
4. Record URL and access date per non-unknown cell; never fill from model memory.
5. Collect user opinions from public sources (Hacker News search API, app stores) and paraphrase them with links.
6. After each batch, count filled rows and cells; reject output where rows were added with only unknown cells to look complete.
7. Write the analysis only from filled rows and state the coverage numbers.

## Pitfalls

- One giant pass that runs out of context and silently pads the rest.
- Marking features as present from memory.
- Quoting long passages from reviews instead of paraphrasing.

## Verification

- Coverage numbers (filled rows, cells, sources per feature) are stated and match the file.
- Random sample of ten cells: each source URL supports the status.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
