---
name: skill-catalog-selection
description: "Select a useful subset of skills from a big catalog for one project: map project tasks to skills, prefer skills with tests and clear triggers, avoid overlapping or conflicting ones, and keep a list of what was rejected. Use when \"add skills from my repo\", \"install the remaining skills\", \"pick the best skills for this project\", or when too many skills make triggering noisy."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Choosing which skills to install from a large catalog

Fewer, well-matched skills beat many overlapping ones; write down why each is in.

## When to use

- A project has access to hundreds or thousands of skills.
- Skills overlap and the wrong one triggers.

## Procedure

1. List the project's recurring tasks (from README, CI, recent PRs).
2. Search the catalog per task; shortlist up to 3 candidates each.
3. Prefer skills with explicit triggers, tests or evals, and a license compatible with the project.
4. Detect overlap: two skills with the same trigger phrases; keep one or narrow the description.
5. Install, then try 3 real prompts and check which skill loads.
6. Record chosen and rejected skills with one-line reasons; ask before removing anything already installed.

## Pitfalls

- Installing everything, which makes the model pick wrong skills.
- Deleting skills the user installed on purpose.

## Verification

- Real prompts trigger the intended skills.
- A short list of chosen/rejected skills exists.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. Skills were added to a project from a multi-thousand-skill catalog in rounds, with the owner asking not to delete existing ones.
