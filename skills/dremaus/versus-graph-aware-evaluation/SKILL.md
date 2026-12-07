---
name: versus-graph-aware-evaluation
description: Evaluate an assistant by task and graph path, not by one generic prompt. Use when changing a graph, profile or prompt, or before releasing an assistant.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus graph-aware evaluation

## When to use

- A graph task or prompt changes.
- A model or profile is upgraded.
- A release needs a quality gate.

## Inputs

- Task fixtures with expected nodes and data.
- Pass criteria and grading method.
- Baseline results.

## Procedure

1. Create at least one fixture per task and one negative fixture.
2. Assert the selected graph nodes and the payload keys.
3. Grade domain accuracy, citation validity and refusal behaviour.
4. Run each fixture more than once to catch variance.
5. Compare with the previous version and record the delta.
6. Block the release when a required rule node or citation check fails.

## Guardrails

- Do not grade only tone or fluency.
- Do not use a fixture with real personal data.
- Do not accept a passing average that hides a failed safety case.

## Verification

- Every task has a fixture.
- Safety and citation cases pass deterministically.
- The report includes pass rate and failures.

## Output

Eval report with task, pass rate, failed cases and graph version.
