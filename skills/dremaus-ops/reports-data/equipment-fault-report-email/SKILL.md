---
name: equipment-fault-report-email
description: "Write a factual fault report or support ticket for an equipment vendor or service partner: what happened with timestamps, evidence, what was already ruled out, the question, and what you need, in the recipient's language. Use when \"write the ticket in English\", \"prepare an e-mail to the CEO/service about this failure\", a device did not start despite a signal, or a power or battery problem needs escalation."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Fault report e-mail for equipment vendors

Timeline, evidence, ruled-out causes, one clear ask.

## When to use

- A device or installation failed and a third party must act.
- The owner works for or with the recipient and needs a professional message.

## Procedure

1. Subject: unit/site, symptom, date.
2. Context in two sentences (who you are relative to the recipient, what was tested).
3. Timeline with local times and measured values; mark user observations separately from logged data. Use only values you have: write "not logged" for a missing value instead of a placeholder or a guess.
4. What was checked and excluded (and how).
5. The specific request (diagnosis, part, visit, setting) and deadline if any.
6. Attachments: charts or PDF report; keep the e-mail body readable without them.
7. Check tone: no blame, no speculation as fact, no internal system names or credentials.

## Pitfalls

- Calling normal behaviour a fault (for example normal air-conditioning consumption) - ask the owner what is normal.
- Raising issues the owner said to ignore.

## Verification

- The owner confirms facts and roles before sending; you never send it yourself unless explicitly asked.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. Examples: generators not starting despite an autostart signal, shore power tripping at night, a battery bank that could not last a night.
