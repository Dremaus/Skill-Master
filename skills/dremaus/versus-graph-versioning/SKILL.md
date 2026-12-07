---
name: versus-graph-versioning
description: Change a domain graph without breaking existing assistants. Use when adding a node, edge or task, or when product concepts change. Keeps graph version, tests and consumer expectations aligned.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus graph versioning

## When to use

- A product adds a concept, task or rule that the assistant must know.
- A node or edge is removed or renamed.
- A graph consumer reports an unknown task or missing node.

## Inputs

- Current graph version and task list.
- Change description and affected tasks.
- Consumers that pin a graph version.

## Procedure

1. List tasks that use the changed node or edge.
2. Add the new node and edges before removing the old ones.
3. Bump version when the slice shape or meaning changes.
4. Update every task entry, depth and max_nodes that depends on the change.
5. Run graph validation and task tests.
6. Update the graph README and consumer notes.

## Guardrails

- Never reuse an id with a different meaning.
- Never remove a node that a task still references.
- Keep old ids as aliases only if the navigator supports them.

## Verification

- Validation passes with the new version.
- Every task has an existing entry and expected nodes.
- The consumer test still sends a valid slice.

## Output

Version number, changed ids, affected tasks and test results.
