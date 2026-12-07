---
name: versus-graph-slice-budgeting
description: Set depth and node limits for a domain graph slice so the prompt stays small. Use when a graph traversal returns too many nodes, when a task gets slower, or before adding a new graph task.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus graph slice budgeting

## When to use

- A task prompt grew beyond the expected token budget.
- A new graph branch would make the slice too broad.
- Two tasks need different amounts of context.

## Inputs

- Task intent and the minimum concepts needed to answer.
- Current slice size and token estimate.
- Available graph branches and their importance.

## Procedure

1. Start from the smallest node set that can answer the question.
2. Set depth 1 for definitions and depth 2 for one level of causes or rules.
3. Set max_nodes between 8 and 24 for most tasks; never above 40.
4. Prefer rule and metric nodes over long narrative nodes.
5. Add a truncation flag when the limit cuts a branch.
6. Test that the most important rule node survives the limit.

## Guardrails

- Do not raise the limit to hide a poorly designed graph.
- Do not send the whole graph to the model.
- Do not let the model request more nodes in the same call.

## Verification

- The slice fits the task budget.
- The truncation flag is explicit.
- Removing a node changes the answer in the test fixture.

## Output

Depth and max_nodes values, the truncation flag and the retained rule nodes.
