---
name: assistant-behavior-regression
description: "Run a regression suite of 100+ realistic prompts against a tool-using assistant, record which tools really executed, grade answers against expected tools and forbidden phrases, and stop early when a systemic error makes the run meaningless. Use when asked to test an assistant with many prompts, before a release of routing or guard changes, or when users report inconsistent behaviour across modes."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: llm-apps
---

# Assistant behavior regression

## When to use

- Changes to routing, guards or prompts need evidence beyond unit tests.
- The owner asks for a test of at least 100 prompts across modes.
- You need to catch invented tool results, wrong language or missing consent prompts.

## Procedure

1. Build the suite in categories (daily summary, mail, calendar, shop, reminders, follow-ups, write actions that must ask for consent, hallucination traps). Each prompt lists required tools, allowed tools and phrases that must not appear without those tools.
2. Make the server return the executed tool names in the response metadata; without it you cannot grade claims.
3. Use a dedicated test device or token with the narrowest permissions; revoke it after the run.
4. Run sequentially with modest pacing to respect provider limits; write results to a local file outside version control.
5. Watch the first 5-10 results. If they all fail with the same error (consent required, quota, 5xx), stop, diagnose and fix that first.
6. Grade automatically, then read failures by category and turn each class of failure into a fix with its own test.
7. Report numbers and failure classes only; keep personal data out of shared reports.

## Pitfalls

- Grading only the text, without executed-tool data.
- Continuing a run where every case fails for one reason.
- Committing results that contain the user's mail or orders.

## Verification

- Results include executed tools for every case.
- A short report lists pass rate per category and the fixes created from the failures.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
