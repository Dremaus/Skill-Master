---
name: versus-domain-graph-navigation
description: Navigate an application domain graph before calling Versus. Use when an assistant must choose a task, traverse a graph slice, or explain why a node was included. Prevents free-form answers from product documentation.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus domain graph navigation

## When to use

- An app assistant needs context for a task such as monthly review, reply draft or source lookup.
- A model answer drifted from the product domain or invented concepts.
- A new task or graph node was added and needs a bounded traversal.

## Inputs

- Graph file with tasks, nodes and edges.
- Task name chosen by a code rule, not by the model.
- max_nodes and depth from the task definition.

## Procedure

1. Validate the graph: unique ids, existing edge endpoints, task entry nodes, limits.
2. Start BFS from every entry node in file order and record visited ids.
3. Follow outgoing edges only, stop at depth and max_nodes, keep deterministic order.
4. Build a slice with node id, type, label, summary and both-endpoint edges.
5. Put the slice in the prompt before the data payload and tell the model not to add nodes.
6. Record task name, graph version and node count in audit metadata, never the answer text.

## Guardrails

- The model never chooses new nodes or reads the full graph.
- No customer rows, names, e-mails or identifiers in node summaries.
- Unknown task fails closed instead of falling back to a generic prompt.

## Verification

- The same task and graph produce the same node list.
- The slice contains the required rule nodes for the task.
- The slice length is at most max_nodes.

## Output

A deterministic graph slice plus a short note which task and nodes were used.
