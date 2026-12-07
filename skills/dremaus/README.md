# Dremaus assistant skills

54 skills for Versus assistants in Dremaus applications. Each skill is
self-contained and names the app, the task, the inputs, the procedure, the
guardrails and the verification.

## Domains

- Versus cross-cutting: graph navigation, PII, approval, citations, budgets,
  degradation, audit and incident response.
- OSK Control: monthly review, margin, operations, deadlines, PKK and demo data.
- SignalSend: reply and variant drafts, unslop gate, human send approval,
  lead context and intent rules.
- SerwisPro: product explanation, work description, money, offline, FA(3)/KSeF
  and customer data.
- ePapug: collections, retrieval, citations, letters, author-only boundary and
  disclaimer.
- eSkarbonka: rules, calculator, sources, disclaimer, local-first and yearly
  rules.
- Fleet Tech: diagnostic explanation, read-only boundary, alarm context and
  safety check.

## Which skills an assistant loads

| Assistant | Always load | Domain skills |
| --- | --- | --- |
| Versus profile | `versus-domain-graph-navigation`, `versus-service-token-boundary`, `versus-opt-in-toggle-enforcement`, `versus-pii-masking-before-prompt`, `versus-human-approval-gate`, `versus-failure-degradation` | citation, structured answer, audit, budget, retention |
| OSK Control | graph navigation, context minimization, PII, human approval, audit | `osk-assistant-monthly-review`, `osk-assistant-margin-explanation`, `osk-assistant-course-operations`, `osk-assistant-document-deadlines`, `osk-assistant-pkk-boundary`, `osk-assistant-demo-data-guard` |
| SignalSend | graph navigation, approval, PII, context minimization | `signalsend-assistant-reply-draft`, `signalsend-assistant-variant-draft`, `signalsend-assistant-unslop-gate`, `signalsend-assistant-human-send-approval`, `signalsend-assistant-lead-context-minimization`, `signalsend-assistant-intent-rules-boundary` |
| SerwisPro | graph navigation, context minimization, PII, approval | `serwispro-assistant-product-explain`, `serwispro-assistant-work-description`, `serwispro-assistant-money-rules`, `serwispro-assistant-offline-boundary`, `serwispro-assistant-fa3-ksef-boundary`, `serwispro-assistant-customer-data-boundary` |
| ePapug | graph navigation, citation integrity, prompt injection, approval | `epapug-assistant-collection-map`, `epapug-assistant-source-retrieval`, `epapug-assistant-citation-contract`, `epapug-assistant-letter-draft`, `epapug-assistant-author-only-boundary`, `epapug-assistant-legal-disclaimer` |
| eSkarbonka | graph navigation, citation integrity, context minimization, approval | `eskarbonka-assistant-rule-explain`, `eskarbonka-assistant-calculator-explain`, `eskarbonka-assistant-source-grounding`, `eskarbonka-assistant-tax-disclaimer`, `eskarbonka-assistant-local-first-boundary`, `eskarbonka-assistant-yearly-rules` |
| Fleet Tech | graph navigation, service token boundary, prompt injection, incident response | `fleettech-assistant-diagnostic-explain`, `fleettech-assistant-read-only-boundary`, `fleettech-assistant-alarm-context`, `fleettech-assistant-safety-check` |

The first group is for coding or operator sessions that build and review an
assistant. The domain group is the checklist the session loads for that app.
Runtime prompts still come from the app graph and the Versus profile; these
files are not fetched by the model at request time.

## Graph contract

Assistants select a task, traverse an application graph deterministically and
send only a graph slice plus minimum data. The shared contract is in
`Dremaus/Versus/docs/DOMAIN_GRAPHS.md`. These skills do not grant tools to
service tokens and do not change the human approval rule.
