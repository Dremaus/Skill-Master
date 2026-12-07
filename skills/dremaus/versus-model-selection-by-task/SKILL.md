---
name: versus-model-selection-by-task
description: Choose a model from the app profile and keep the client from overriding it. Use when a task needs a cheaper or stronger model, or when a request names a model directly.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus model selection by task

## When to use

- A profile lists allowed models.
- A client sends a model name or auto.
- A task is too slow or too expensive.

## Inputs

- Profile model list and task intent.
- Cost and latency targets.
- Allowed parameter ranges.

## Procedure

1. Let the profile choose the first model for auto.
2. Reject a model outside the profile list.
3. Ignore client temperature and max_tokens above the profile cap.
4. Use a small model for classification and a larger one for drafting.
5. Keep vision tasks on a vision-capable model only.
6. Test an unknown model returns 400.

## Guardrails

- No router choice outside the profile.
- No client override of the system prompt.
- No fallback to a model that cannot accept the input.

## Verification

- Auto uses the profile default.
- A foreign model is rejected.
- The response header names the used model.

## Output

Selected model, profile, parameters and the rejection test.
