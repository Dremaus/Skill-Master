# Dremaus ops skills: how they are built and tested

`skills/dremaus-ops/` holds operational skills distilled from real Claude Code
working sessions. The catalog with one row per skill is
[skills/dremaus-ops/README.md](../skills/dremaus-ops/README.md); this page
explains the layout, the checks and the latest evaluation results.

## Layout

```text
skills/dremaus-ops/<domain>/<skill>/
  SKILL.md              frontmatter + When to use / Procedure / Pitfalls / Verification
  scripts/*.mjs         optional Node helpers, no dependencies
  scripts/*.test.mjs    node:test tests, one per helper
  evals/evals.json      should-trigger and should-not-trigger prompts, tasks with checklists
  evals/results.json    the last evaluation run for this skill
```

Domains: `home-server`, `edge-proxy`, `git-ci`, `agent-orchestration`,
`windows-dev`, `web-apps`, `reports-data`, `edge-iot`, `debugging`,
`security-privacy`.

## Commands

| Command | What it checks |
| --- | --- |
| `npm run ops:lint` | Frontmatter (`name` equals folder, kebab-case, description of at most 1024 characters containing "Use when", no angle brackets), required sections, relative links resolve, no duplicate skill names in the whole repository, eval file shape (at least 2 should-trigger, 1 should-not-trigger, 1 task with a checklist of 2 or more items), every mentioned script exists and has a test, and the pack README is current. |
| `npm run ops:test` | All `scripts/*.test.mjs` files plus the tooling tests in `tests/ops-skills-tooling.test.mjs`. |
| `npm run ops:privacy` | Privacy scan over the pack, its tooling, the workflow and this page. |
| `npm run ops:readme` | Regenerates `skills/dremaus-ops/README.md`. |
| `npm run ops:check` | All of the above. |

CI: `.github/workflows/ops-skills.yml` runs lint and all tests on Ubuntu and
Windows (Node 22), then the privacy scan, a commit e-mail check for the pull
request range and gitleaks (pinned container image) over the pack. It is
separate from `validate.yml`.

## Privacy rules for this pack

The repository is public. Skills are generalised from private work, so:

- No secrets, tokens, keys or passwords, not even revoked ones.
- No real IP addresses, private hostnames, user names, Windows user paths,
  e-mail addresses, customer or lead data, or counts that identify a client.
  Use placeholders (`<host>`, `<user>`, `example.com`, documentation ranges
  `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`).
- Tests that need such values build them at runtime (for example
  `[10, 1, 2, 3].join('.')`) so the source never contains them.

`scripts/ops-skills/privacy-scan.mjs` enforces this with rules for private keys,
GitHub/AWS/Slack/Google/Stripe/LLM API tokens, Tailscale keys, JWT-like tokens,
SSH public keys, secret assignments, IPv4 addresses outside an allow-list,
e-mails outside example domains, Windows/MSYS/home paths with user names, MAC
addresses, PESEL numbers (checksum), Polish phone numbers and tailnet host names.
Matches are printed redacted. Two extra layers:

- `PRIVACY_DENYLIST=<file>`: a local, never-committed list of private terms
  (names, hosts, products). Run it before every push.
- `--git-range A..B`: fails if any commit author or committer e-mail in the
  range is not a GitHub noreply address.

## Evaluation method

Each skill's `evals/evals.json` is run in two ways; results go to
`evals/results.json` in the skill folder.

1. **Routing.** A model sees only the descriptions of 148 skills (this pack plus
   40 distractor skills from the catalog, such as `deployment-patterns`,
   `systematic-debugging`, `git-workflow`, `security-review`) and picks at most
   two skills per prompt, or none. A should-trigger prompt passes when the skill
   is picked; a should-not-trigger prompt passes when it is not.
2. **Tasks.** An executor model gets only the skill's `SKILL.md` (and its
   scripts) and answers the task prompt in writing, without tools that touch a
   real system. A separate grader model checks each checklist item against the
   answer. A task passes only if every item passes.

Router, executor and grader were Claude Sonnet subagents. The results measure
whether the skill text leads a model to the right behaviour; they are not a
substitute for running the procedures on real systems.

## Latest results (2026-12-07)

These numbers cover all 108 skills delivered in the dremaus-ops pull request
series; each skill's own `evals/results.json` holds its details, including the
first-run failure for the skills listed below.

| Check | Result |
| --- | --- |
| Lint | 108 / 108 skills |
| Script tests | 74 / 74 tests in 33 scripts, plus 7 tooling tests |
| Routing, should trigger | 217 / 217 |
| Routing, should not trigger | 216 / 216 |
| Tasks, first run | 104 / 108 (433 / 437 checklist items) |
| Tasks after fixes (re-run with fresh executor and grader) | 108 / 108 (437 / 437 checklist items) |
| Privacy scan and gitleaks | clean |

The four first-run failures and what changed:

- `skill-usage-evidence-audit`: the answer grouped some skills as "others".
  The procedure now requires one row per loaded skill. The first re-run still
  failed (the prompt named no skills, so the rule column was a placeholder);
  the task prompt now lists the 12 loaded skills and the work done, and the
  second re-run passed.
- `domain-purchase-decision`: the executor could not browse, so it gave no
  prices or sources. The procedure now says what to deliver offline (table with
  first-year and renewal columns, prices marked to-verify, official price page
  named), and the checklist item accepts a named source when offline.
- `non-avx-cpu-compatibility`: the answer did not name the remedy for a failing
  probe. The procedure now states it (baseline build, never removing the probe).
- `equipment-fault-report-email`: the task prompt had almost no data, so the
  timeline was placeholders. The prompt now contains the notes the ticket should
  be built from, and the skill says to write "not logged" instead of a guess.
