---
name: served-model-verification
description: "Show and log which model and provider actually answered after automatic selection and failover, so the label in the UI matches reality and cost and quality reports are attributable. Use when users say the model indicator shows one model while another answered, when failover switched providers silently, or when a task view cannot tell which model is working now."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: llm-apps
---

# Served model verification

## When to use

- The UI shows the chosen or default model, not the one that served the answer.
- Failover switched providers mid-task and reports attribute cost to the wrong model.
- A long-running task shows a model that stopped working on it minutes ago.

## Procedure

1. Separate three values in the data model: requested model, routed model, served model (the one that returned the final tokens).
2. Return the served provider and model with every response and every task step; stream an update when failover switches.
3. Render the served value in the UI under the answer and in the task header; show the requested one only when it differs, labelled as such.
4. Write the served value into cost and usage records.
5. Test with a fake router that fails the first provider: the response, the UI label and the usage row all show the second provider.

## Pitfalls

- Updating the label from the user's selection instead of the server's response.
- Caching the first step's model for the whole task.
- Logging cost under the requested model.

## Verification

- After a forced failover, response metadata, UI label and usage row agree on the served model.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
