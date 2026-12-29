---
name: parallel-agent-coexistence
description: "Share a machine or repository with another agent working at the same time: divide files, ports and branches, detect their activity, never revert their commits, and report collisions. Use when \"another session is already working on this\", \"work in parallel with DeepSeek/OpenCode\", a port is already in use, or foreign commits appear on your branch."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Working alongside another agent

Assume the other agent is right about its own files; coordinate through the user, not through overwrites.

## When to use

- Two agents edit the same repository or run servers on the same machine.
- You see changes or processes you did not create.

## Procedure

1. Agree (through the user) on file ownership: which paths each agent may change.
2. Use separate worktrees or clones and separate branches.
3. Before starting a server, check the port; if busy, pick another (do not kill the other process).
4. Never revert, delete or rebase away commits you did not make; report them with SHA and branch.
5. When your work depends on theirs, wait for their PR or merge; do not copy their files into yours.
6. In the report, list any shared state you touched (ports, containers, branches).

## Pitfalls

- Two sessions with the same title on the same worktree (for example one restarted by the owner in a desktop app on another model). List processes for the folder before starting; stop only your own and queue the next stage on the other session's commit.

- Deleting a branch that is the only reference to the other agent's commits.
- Fixing their failing test inside your PR without telling anyone.

## Verification

- `git log` on your branch contains only your commits.
- Their processes and files are untouched.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone.
