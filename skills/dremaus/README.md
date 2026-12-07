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

## Graph contract

Assistants select a task, traverse an application graph deterministically and
send only a graph slice plus minimum data. The shared contract is in
`Dremaus/Versus/docs/DOMAIN_GRAPHS.md`. These skills do not grant tools to
service tokens and do not change the human approval rule.
