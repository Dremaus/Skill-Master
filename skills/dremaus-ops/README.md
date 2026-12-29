# Dremaus ops skills

116 skills distilled from real Claude Code working sessions (home server,
Cloudflare edge, git/CI, agent orchestration, Windows, web apps, reports, edge IoT,
debugging and privacy). Every example is generalised: no hosts, addresses, names or
customer data from the original sessions.

## How each skill is tested

- **Lint** (`npm run ops:lint`): frontmatter, `name` equals folder, description of at most
  1024 characters with a "Use when" trigger, required sections, resolving links, no
  duplicate names anywhere in the repository, and a valid `evals/evals.json`.
- **Script tests** (`npm run ops:test`): 33 skills ship Node helper scripts without
  dependencies; each script has a `node:test` file that runs on Linux and Windows in CI.
- **Evals**: `evals/evals.json` holds prompts that should and should not trigger the skill
  and at least one task with a pass checklist. `evals/results.json` stores the last run:
  routing (a model picked skills from this pack plus distractor skills by description
  only) and task runs (a model given only the SKILL.md did the task, a separate grader
  checked the checklist). See [docs/OPS-SKILLS.md](../../docs/OPS-SKILLS.md).
- **Privacy scan** (`npm run ops:privacy`) and gitleaks run in CI on every pull request.

## Skills

### Home server and self-hosting (17)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [build-off-server-deploy](home-server/build-off-server-deploy/SKILL.md) | Avoid building containers on a small production VPS: build in CI or locally, ship the image (registry or docker save/load), deploy without compiling, and kee... | - | routing 4/4, task 1/1 |
| [compose-dependent-recreate](home-server/compose-dependent-recreate/SKILL.md) | When recreating one Compose service (new image, new env), also recreate services that attach to it via network_mode, shared namespaces or startup-only connec... | - | routing 4/4, task 1/1 |
| [compose-env-safe-edit](home-server/compose-env-safe-edit/SKILL.md) | Change values in .env files used by Docker Compose on servers without breaking them: newline guards, no duplicate keys, root-owned files, CRLF, and required-... | `env-upsert.mjs` | routing 4/4, task 1/1 |
| [container-self-update-with-rollback](home-server/container-self-update-with-rollback/SKILL.md) | Design or review a nightly updater that pulls new container images, backs up data, gates on health checks and an HTTP smoke test, and rolls back automatically. | - | routing 4/4, task 1/1 |
| [crlf-shell-scripts-on-linux](home-server/crlf-shell-scripts-on-linux/SKILL.md) | Prevent and repair Windows line endings in shell scripts, env files, Dockerfiles and config lists deployed from a Windows machine to Linux, which cause "$'\r... | `check-eol.mjs` | routing 4/4, task 1/1 |
| [headless-wifi-netplan-server](home-server/headless-wifi-netplan-server/SKILL.md) | Bring a laptop-turned-server online over Wi-Fi with netplan so it survives reboots, with power saving off and the IP visible at login. | - | routing 4/4, task 1/1 |
| [non-avx-cpu-compatibility](home-server/non-avx-cpu-compatibility/SKILL.md) | Check and handle old x86 CPUs without AVX/AVX2 (first-generation Intel Core, old Atoms) when installing Node, Bun-based CLIs, coding agents or containers, an... | - | routing 4/4, task 1/1 |
| [offbox-backup-restore-drill](home-server/offbox-backup-restore-drill/SKILL.md) | Set up backups of a small server to another machine and prove them with a restore test: what to copy, how to encrypt and rotate, and how to restore into a sc... | - | routing 4/4, task 1/1 |
| [offline-apt-dependency-bundle](home-server/offline-apt-dependency-bundle/SKILL.md) | Build an offline bundle of Debian/Ubuntu packages (with the full dependency closure resolved against the target base system) for installers or machines witho... | - | routing 4/4, task 1/1 |
| [pipefail-sigpipe-smoke-tests](home-server/pipefail-sigpipe-smoke-tests/SKILL.md) | Find and fix shell checks that fail randomly with exit code 141 because `grep -q`, `head` or `awk exit` closes the pipe early while `set -o pipefail` is on. | `find-pipefail-grep.mjs` | routing 4/4, task 1/1 |
| [private-ghcr-images-on-server](home-server/private-ghcr-images-on-server/SKILL.md) | Let a server pull private GitHub Container Registry images safely: a read-only token, login via stdin, where credentials are stored, and what to do if the to... | - | routing 4/4, task 1/1 |
| [qemu-iso-install-smoke-test](home-server/qemu-iso-install-smoke-test/SKILL.md) | Test an installer ISO end to end in QEMU before anyone burns it to USB: unattended install, first boot, service health and smoke test, with timeouts that are... | - | routing 4/4, task 1/1 |
| [sqlite-row-count-guard](home-server/sqlite-row-count-guard/SKILL.md) | Protect a production SQLite database during migrations, deploys and updates: take a consistent backup, record row counts of key tables, run the change, and f... | `count-guard.mjs` | routing 4/4, task 1/1 |
| [ssh-automation-safe-defaults](home-server/ssh-automation-safe-defaults/SKILL.md) | A standard SSH invocation and habits for scripted access to servers: batch mode, timeouts, pinned host keys in a dedicated known_hosts, connection reuse, and... | - | routing 4/4, task 1/1 |
| [static-site-atomic-deploy](home-server/static-site-atomic-deploy/SKILL.md) | Deploy a static site directory to a server behind a reverse proxy from an exact git commit, with a backup, an atomic swap, a check and a ready rollback script. | - | routing 4/4, task 1/1 |
| [ubuntu-autoinstall-iso-debug](home-server/ubuntu-autoinstall-iso-debug/SKILL.md) | Diagnose and fix a custom Ubuntu Server autoinstall ISO that fails on real hardware: checksum errors, empty offline bundles, missing installer network, wrong... | - | routing 5/5, task 1/1 |
| [user-run-command-handoff](home-server/user-run-command-handoff/SKILL.md) | Write commands that a non-technical user will type or paste on a machine you cannot reach, so they work the first time and return evidence you can read. | - | routing 4/4, task 1/1 |

### Edge, Cloudflare and reverse proxy (8)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [caddy-config-validate-before-reload](edge-proxy/caddy-config-validate-before-reload/SKILL.md) | Validate a Caddyfile inside the running container before reloading, with the same mounts and environment, and roll back on failure. | - | routing 4/4, task 1/1 |
| [caddy-path-prefix-hosting](edge-proxy/caddy-path-prefix-hosting/SKILL.md) | Host several sites or language versions under path prefixes (/pl/, /en/, /app/) in Caddy without breaking asset URLs: when to use handle_path (strips the pre... | - | routing 4/4, task 1/1 |
| [cloudflare-access-private-apps](edge-proxy/cloudflare-access-private-apps/SKILL.md) | Put admin or internal web apps behind Cloudflare Access (Zero Trust) and verify the protection from outside, while keeping public sites public. | - | routing 4/4, task 1/1 |
| [cloudflare-hostname-troubleshoot](edge-proxy/cloudflare-hostname-troubleshoot/SKILL.md) | Debug Cloudflare Tunnel public hostnames that return 530, error 1016, 502 or the wrong site, and separate local DNS caching from real misconfiguration. | - | routing 4/4, task 1/1 |
| [cloudflare-tunnel-home-exposure](edge-proxy/cloudflare-tunnel-home-exposure/SKILL.md) | Decide and execute how to publish apps from a home server without opening router ports: Cloudflare Tunnel setup, the trade-offs to accept, the token handling... | - | routing 4/4, task 1/1 |
| [domain-purchase-decision](edge-proxy/domain-purchase-decision/SKILL.md) | Pick a TLD and registrar for a small project with verified prices (first year, renewal, transfer, VAT net/gross), DNS compatibility with the planned CDN or t... | - | routing 4/4, task 1/1 |
| [edge-cache-asset-versioning](edge-proxy/edge-cache-asset-versioning/SKILL.md) | Make CSS, JS and images update immediately after deploy when a CDN (for example Cloudflare) caches them for hours: content-hash query strings or filenames, L... | `version-assets.mjs` | routing 4/4, task 1/1 |
| [security-headers-after-domain-migration](edge-proxy/security-headers-after-domain-migration/SKILL.md) | Audit and fix response headers when sites move to new domains or a new proxy: HSTS duplicates, nosniff, frame options, referrer policy, and CSP connect-src e... | `find-old-domain.mjs` | routing 4/4, task 1/1 |

### Git, pull requests and CI (14)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [branch-recut-foreign-commits](git-ci/branch-recut-foreign-commits/SKILL.md) | Fix a PR whose branch accidentally contains commits that are not yours (from a stale local main or another session): re-cut from origin/main, cherry-pick onl... | - | routing 4/4, task 1/1 |
| [ci-failure-triage](git-ci/ci-failure-triage/SKILL.md) | Classify a failing CI run quickly before changing code: billing or runner problems, stale or missing checks, flaky timing, environment-only failures, real re... | - | routing 4/4, task 1/1 |
| [ci-guard-tests-respect](git-ci/ci-guard-tests-respect/SKILL.md) | Work with CI guard rules (grep checks that forbid fetch calls, write endpoints, PUT methods or certain paths in some packages) without weakening them: change... | - | routing 4/4, task 1/1 |
| [commit-identity-noreply](git-ci/commit-identity-noreply/SKILL.md) | Make sure commits pushed to public repositories use a noreply identity and never a private e-mail, including fresh clones and worktrees with no identity set.... | `check-commit-emails.mjs` | routing 4/4, task 1/1 |
| [external-review-verification](git-ci/external-review-verification/SKILL.md) | Respond to a review comment from another person or bot on your PR: reproduce the claim, concede real bugs plainly, fix with a test, and decline only with evi... | - | routing 4/4, task 1/1 |
| [generated-file-ci-parity](git-ci/generated-file-ci-parity/SKILL.md) | Regenerate committed generated artifacts (bundles, packed payloads, lockfile-derived files) so they match what CI produces byte for byte, even on Windows. | - | routing 4/4, task 1/1 |
| [merge-conflict-resolution-checks](git-ci/merge-conflict-resolution-checks/SKILL.md) | Resolve merge conflicts without silently losing code: correct use of ours/theirs, checking out MERGE_HEAD versions, and a scan for leftover markers, unbalanc... | `conflict-scan.mjs` | routing 4/4, task 1/1 |
| [merge-gate-all-checks-green](git-ci/merge-gate-all-checks-green/SKILL.md) | Decide whether a PR may be merged: every required check present and passing for the current head commit, no pending or missing checks, and the owner consent... | `checks-gate.mjs` | routing 4/4, task 1/1 |
| [pr-deploy-rollback-section](git-ci/pr-deploy-rollback-section/SKILL.md) | Write and check pull request descriptions that say how the change is deployed, how to verify it, and how to roll it back, so an owner can approve a merge fro... | `check-pr-body.mjs` | routing 4/4, task 1/1 |
| [shared-checkout-git-safety](git-ci/shared-checkout-git-safety/SKILL.md) | Rules for committing in a repository where the user or other agents have uncommitted work: explicit paths only, no stash, no reset, no broad add, and how to... | - | routing 4/4, task 1/1 |
| [stacked-pr-merge-order](git-ci/stacked-pr-merge-order/SKILL.md) | Merge a chain of stacked PRs (each based on the previous branch) in the right order with squash merges, retargeting bases and resolving the duplicate-change... | - | routing 4/4, task 1/1 |
| [test-gate-explicit-fail-zero](git-ci/test-gate-explicit-fail-zero/SKILL.md) | Gate commits and claims on an explicit test summary (fail 0, all suites ran) instead of exit codes of chained commands that can pass by accident. | - | routing 4/4, task 1/1 |
| [upstream-pr-from-fork](git-ci/upstream-pr-from-fork/SKILL.md) | Open pull requests to an upstream open-source project from a fork: find the right base branch, ship only the parts that apply to it, handle async fork creati... | - | routing 4/4, task 1/1 |
| [worktree-lifecycle-windows](git-ci/worktree-lifecycle-windows/SKILL.md) | Create, bootstrap and remove git worktrees for parallel PRs, including Windows file-lock failures, deleted branches under a live worktree and missing depende... | - | routing 4/4, task 1/1 |

### Agent orchestration and session hygiene (17)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [agent-claim-audit](agent-orchestration/agent-claim-audit/SKILL.md) | Before reporting work as done, audit your own or another agent's claims: tests that were really run, mechanisms that exist in code, numbers that still hold a... | - | routing 4/4, task 1/1 |
| [agent-report-review-followup](agent-orchestration/agent-report-review-followup/SKILL.md) | Review a report written by another coding agent, separate verified facts from claims, check the claims that matter, and write the next prompt for that agent. | - | routing 4/4, task 1/1 |
| [coding-task-brief](agent-orchestration/coding-task-brief/SKILL.md) | Write a task brief for an autonomous coding agent that it can finish and a reviewer can accept on the first pass: evidence, exact steps, tests to run before... | - | not run |
| [consent-scope-tracking](agent-orchestration/consent-scope-tracking/SKILL.md) | Record exactly what the owner approved ("merge and deploy everything green", "you may write to that device") and apply it only to that scope and time, includ... | - | routing 4/4, task 1/1 |
| [external-model-test-prompt](agent-orchestration/external-model-test-prompt/SKILL.md) | Write a prompt that asks another model or agent to run and test your change independently and report back in a fixed format, with a verdict, exact commands,... | - | routing 4/4, task 1/1 |
| [harness-gap-diagnosis](agent-orchestration/harness-gap-diagnosis/SKILL.md) | When a delegated agent fails or produces weak work, look for the missing capability or wrong default in the agent harness (tools, limits, mode, permissions)... | - | not run |
| [owner-status-report-nontechnical](agent-orchestration/owner-status-report-nontechnical/SKILL.md) | Report progress to a busy, non-technical owner reading on a phone: what changed, what works now, what they must click or decide, and what is not verified, in... | - | routing 4/4, task 1/1 |
| [owning-mistakes-under-pressure](agent-orchestration/owning-mistakes-under-pressure/SKILL.md) | Recover trust after a wrong conclusion or a failed step, especially with an angry user doing physical work: state the error plainly, give the corrected fact... | - | routing 4/4, task 1/1 |
| [parallel-agent-coexistence](agent-orchestration/parallel-agent-coexistence/SKILL.md) | Share a machine or repository with another agent working at the same time: divide files, ports and branches, detect their activity, never revert their commit... | - | routing 4/4, task 1/1 |
| [permission-denial-handling](agent-orchestration/permission-denial-handling/SKILL.md) | What to do when an action is denied by the permission system, a safety classifier or a hook: stop that action, do not route around it, record it, and ask the... | - | routing 4/4, task 1/1 |
| [session-continuation-prompt](agent-orchestration/session-continuation-prompt/SKILL.md) | Write a handover prompt that lets a fresh agent session continue the work without the old context: state, rules, what is done and verified, what is open, wha... | - | routing 4/4, task 1/1 |
| [ship-stage-gate](agent-orchestration/ship-stage-gate/SKILL.md) | Decide whether a product increment ships and as what (local demo, private beta, public beta, production) using explicit criteria: legal and safety risk, data... | - | routing 4/4, task 1/1 |
| [skill-catalog-selection](agent-orchestration/skill-catalog-selection/SKILL.md) | Select a useful subset of skills from a big catalog for one project: map project tasks to skills, prefer skills with tests and clear triggers, avoid overlapp... | - | routing 4/4, task 1/1 |
| [skill-usage-evidence-audit](agent-orchestration/skill-usage-evidence-audit/SKILL.md) | Produce an honest audit of which agent skills were applied in a task, each with file and pattern evidence, instead of listing skill names to reach a quota. | - | routing 4/4, task 1/1 |
| [sqlite-readonly-agent-monitor](agent-orchestration/sqlite-readonly-agent-monitor/SKILL.md) | Watch the progress of a local agent application (sessions, messages, status) by reading its SQLite database strictly read-only from a snapshot copy, so the r... | `ro-query.mjs` | routing 4/4, task 1/1 |
| [subagent-capacity-fallback](agent-orchestration/subagent-capacity-fallback/SKILL.md) | Keep delegated agent sessions (OpenCode, Codex, other CLIs) moving when subscriptions, free quotas or providers run out: pick the model by task difficulty, d... | - | not run |
| [ui-description-for-text-only-models](agent-orchestration/ui-description-for-text-only-models/SKILL.md) | Turn screens into precise text descriptions (layout, components, states, measurements, problems) so a text-only model or another agent without vision can imp... | - | routing 4/4, task 1/1 |

### Windows development pitfalls (9)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [eol-rewrite-guard](windows-dev/eol-rewrite-guard/SKILL.md) | Detect and undo commits where files changed only by line endings (CRLF/LF), which create huge diffs and conflicts, typically after changing core.autocrlf or... | `eol-diff-guard.mjs` | routing 4/4, task 1/1 |
| [git-bash-path-translation](windows-dev/git-bash-path-translation/SKILL.md) | Avoid broken paths when Git Bash, native Windows Node/Python and PowerShell share work: /c/... and /tmp inside code, MSYS converting arguments that start wit... | - | routing 4/4, task 1/1 |
| [heredoc-escape-corruption](windows-dev/heredoc-escape-corruption/SKILL.md) | Stop backslashes, \r, \b, \t and quotes from being mangled when code is written through bash heredocs, python -c, sed or PowerShell strings, and detect the d... | `find-control-chars.mjs` | routing 4/4, task 1/1 |
| [local-dev-process-hygiene](windows-dev/local-dev-process-hygiene/SKILL.md) | Start dev servers and test servers on free ports and stop only the processes you started, verified by PID, port and command line; never kill broad process na... | - | routing 4/4, task 1/1 |
| [powershell-docker-bash-quoting](windows-dev/powershell-docker-bash-quoting/SKILL.md) | Run multi-step bash in Docker containers or over SSH from PowerShell without losing $ variables, quotes or output: write the script to a file, mount it, run... | - | routing 4/4, task 1/1 |
| [powershell-script-bom-encoding](windows-dev/powershell-script-bom-encoding/SKILL.md) | Keep .ps1 scripts with non-ASCII text (Polish, German) working in Windows PowerShell 5.1, which reads BOM-less files as ANSI, and check or add the BOM automa... | `ps1-bom-check.mjs` | routing 4/4, task 1/1 |
| [tls-interception-build-fix](windows-dev/tls-interception-build-fix/SKILL.md) | Recognise and work around TLS interception by antivirus HTTPS scanning or corporate proxies that break docker build, npm/pnpm, pip and git with certificate e... | - | routing 4/4, task 1/1 |
| [windows-console-encoding-python](windows-dev/windows-console-encoding-python/SKILL.md) | Fix UnicodeEncodeError on cp1250/cp1252 consoles, BOM issues in executed scripts, Polish characters getting mangled, and python -I hiding user-installed pack... | - | routing 4/4, task 1/1 |
| [wsl-docker-disk-reclaim](windows-dev/wsl-docker-disk-reclaim/SKILL.md) | Recover a full C: drive caused by Docker Desktop's WSL2 virtual disk growing, safely and with the owner's consent for destructive steps. | - | routing 4/4, task 1/1 |

### Web apps and websites (9)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [cold-email-legal-gate](web-apps/cold-email-legal-gate/SKILL.md) | Add an explicit legal-basis gate to an outreach or cold-email tool so nothing is sent until the operator confirms the legal basis (consent or another basis a... | - | routing 4/4, task 1/1 |
| [full-page-screenshot-pipeline](web-apps/full-page-screenshot-pipeline/SKILL.md) | Capture full-page and viewport screenshots of web pages for docs or portfolios on a machine without Chrome or Edge, and handle image limits (WebP 16383 px),... | - | routing 4/4, task 1/1 |
| [perimeter-check-spa-fallback](web-apps/perimeter-check-spa-fallback/SKILL.md) | Check which sensitive paths (/.env, /admin, /api/export, /.git/config) are really exposed on a web app, without being fooled by SPA fallback that returns 200... | `perimeter-check.mjs` | routing 4/4, task 1/1 |
| [polish-copy-slogan-check](web-apps/polish-copy-slogan-check/SKILL.md) | Find and rewrite generic slogan constructions in Polish marketing copy ("X, nie Y", "nie X, tylko Y", "to nie X - to Y"), repeated facts and contradictions b... | `slogan-scan.mjs` | routing 4/4, task 1/1 |
| [pwa-base-path-build](web-apps/pwa-base-path-build/SKILL.md) | Build and verify a PWA that is served under a sub-path such as /app/: bundler base, manifest scope and start_url, service worker scope and registration path,... | `check-pwa-base.mjs` | routing 4/4, task 1/1 |
| [robots-txt-crawl-gate](web-apps/robots-txt-crawl-gate/SKILL.md) | Implement the robots.txt decision for a scraper or lead-enrichment job correctly per RFC 9309: unreachable robots (5xx, network error) means disallow all, 4x... | `robots-decision.mjs` | routing 4/4, task 1/1 |
| [service-worker-proxied-path-denylist](web-apps/service-worker-proxied-path-denylist/SKILL.md) | Prevent a PWA service worker navigation fallback from hijacking paths that belong to other backends on the same origin (remote panels, admin UIs, API docs),... | - | routing 4/4, task 1/1 |
| [ssrf-ip-guard](web-apps/ssrf-ip-guard/SKILL.md) | Block server-side requests to private, loopback, link-local and metadata addresses after DNS resolution, including IPv4-mapped IPv6 addresses, redirects and... | `ip-guard.mjs` | routing 4/4, task 1/1 |
| [website-verify-script](web-apps/website-verify-script/SKILL.md) | Write a small, deterministic verification script for a site: status codes, redirects, required text, absent text, headers and sitemap counts, with retries fo... | `verify-site.mjs` | routing 4/4, task 1/1 |

### Reports, documents and data analysis (15)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [charge-cycle-stage-analysis](reports-data/charge-cycle-stage-analysis/SKILL.md) | Classify charger stages (bulk, absorption, float, discharge) from voltage and current history, detect charge cycles that never complete or stay in bulk too l... | `charge-stages.mjs` | routing 4/4, task 1/1 |
| [chart-wheel-pinch-zoom](reports-data/chart-wheel-pinch-zoom/SKILL.md) | Implement zoom on time-series charts that behaves like map apps: mouse wheel zooms around the cursor, pinch zooms around the fingers on phones, drag pans, wi... | `zoom-math.mjs` | routing 4/4, task 1/1 |
| [competitor-matrix-sourcing](reports-data/competitor-matrix-sourcing/SKILL.md) | Build a product-by-feature competitor matrix where every non-unknown cell has a source, at least five sources per feature, user opinions from public reviews,... | - | not run |
| [datasheet-fact-verification](reports-data/datasheet-fact-verification/SKILL.md) | Confirm technical facts (battery chemistry, voltage limits, charge parameters, device capabilities) from manufacturer documents instead of inferring them fro... | - | routing 4/4, task 1/1 |
| [email-paste-safe-html](reports-data/email-paste-safe-html/SKILL.md) | Format reports and tables so they stay intact when pasted into Gmail or Outlook: inline styles, simple tables, no grid/flex, no external CSS or scripts, smal... | `email-html-lint.mjs` | routing 4/4, task 1/1 |
| [equipment-fault-report-email](reports-data/equipment-fault-report-email/SKILL.md) | Write a factual fault report or support ticket for an equipment vendor or service partner: what happened with timestamps, evidence, what was already ruled ou... | - | routing 4/4, task 1/1 |
| [fact-confidence-labeling](reports-data/fact-confidence-labeling/SKILL.md) | Label every factual statement in a technical report with its confidence and source: directly from the source (W), inferred (Ś) or no data (N), with the page... | `check-confidence-tags.mjs` | routing 4/4, task 1/1 |
| [html-to-pdf-report](reports-data/html-to-pdf-report/SKILL.md) | Produce a PDF report from HTML (tables, charts, two languages) with stable page breaks, embedded fonts, vector or high-resolution charts and a deterministic... | - | routing 4/4, task 1/1 |
| [pii-scan-before-publish](reports-data/pii-scan-before-publish/SKILL.md) | Scan CSV/JSON/text data for personal data before it goes into a public repository, a demo or a report: e-mails, phone numbers, Polish PESEL and NIP with chec... | `pii-scan.mjs` | routing 4/4, task 1/1 |
| [polish-tax-working-analysis](reports-data/polish-tax-working-analysis/SKILL.md) | Prepare a working tax analysis for a Polish sole proprietorship that an accountant will verify: facts from documents, rules with article citations from curre... | - | routing 4/4, task 1/1 |
| [readonly-pdf-drawing-analysis](reports-data/readonly-pdf-drawing-analysis/SKILL.md) | Analyse large technical drawings or manuals in PDF (hundreds of pages of electrical schematics, wiring diagrams) without modifying or copying the source, com... | - | routing 4/4, task 1/1 |
| [report-revision-loop](reports-data/report-revision-loop/SKILL.md) | Apply rounds of owner corrections to a technical report consistently: numbered change requests, global replacements of corrected facts, removing whole topics... | - | routing 4/4, task 1/1 |
| [self-hosted-report-link](reports-data/self-hosted-report-link/SKILL.md) | Publish a report (HTML with charts, optional language versions) at a private-but-shareable URL on your own server with TLS, an unguessable path and no direct... | - | routing 4/4, task 1/1 |
| [statute-reference-extraction](reports-data/statute-reference-extraction/SKILL.md) | Extract and normalise references such as "art. 10 ust. 2 pkt 3", "§ 5" and ranges from Polish legal text to build links or a relation graph between documents... | `extract-refs.mjs` | routing 4/4, task 1/1 |
| [telemetry-window-analysis](reports-data/telemetry-window-analysis/SKILL.md) | Analyse device telemetry for a local-time window: convert to UTC with DST, pull only that range, carry states across gaps, distinguish single samples from av... | `time-window.mjs` | routing 4/4, task 1/1 |

### Edge devices and IoT telemetry (14)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [busybox-command-compat](edge-iot/busybox-command-compat/SKILL.md) | Write shell commands for embedded Linux devices with BusyBox (controllers, routers, gateways) where GNU flags are missing or behave differently: head, grep,... | - | routing 4/4, task 1/1 |
| [connection-flap-hysteresis](edge-iot/connection-flap-hysteresis/SKILL.md) | Stop UI and alerts from flapping between online and offline when a link has short drops: require N consecutive failures to go offline and M successes to come... | `hysteresis.mjs` | routing 4/4, task 1/1 |
| [device-config-validate-before-restart](edge-iot/device-config-validate-before-restart/SKILL.md) | Change per-device configuration files (YAML point maps, unit files) on a server safely: validate against the schema first, back up with a date suffix, restar... | - | routing 4/4, task 1/1 |
| [edge-agent-rollout-automation](edge-iot/edge-agent-rollout-automation/SKILL.md) | Replace manual per-device steps (installing an agent, opening a tunnel, registering keys) with an automated, idempotent enrolment flow that a non-technical o... | - | routing 4/4, task 1/1 |
| [modbus-address-verification](edge-iot/modbus-address-verification/SKILL.md) | Map documentation addresses (00001, 10001, 30001, 40001 notation, PLC memory maps) to protocol addresses and function codes correctly, and verify with live r... | `modbus-address.mjs` | routing 4/4, task 1/1 |
| [on-site-signal-correlation](edge-iot/on-site-signal-correlation/SKILL.md) | Identify which network address, register or message belongs to which physical device by having someone on site toggle devices one by one while you record tra... | - | routing 4/4, task 1/1 |
| [post-deploy-health-recheck](edge-iot/post-deploy-health-recheck/SKILL.md) | Check service health after a deploy without false alarms from the restart window: poll every endpoint with backoff until a settle time, then verify restarts,... | `health-recheck.mjs` | routing 4/4, task 1/1 |
| [readonly-device-inventory](edge-iot/readonly-device-inventory/SKILL.md) | Inventory a production device (PLC, embedded Linux controller, gateway) remotely without changing anything: open ports, services, firmware, interfaces, via a... | - | routing 4/4, task 1/1 |
| [reverse-tunnel-relay-edge](edge-iot/reverse-tunnel-relay-edge/SKILL.md) | Connect devices behind NAT to a cloud relay with reverse SSH tunnels that are restricted per device (only listed ports, no shell), pinned host keys, and a su... | `authorized-keys-line.mjs` | routing 4/4, task 1/1 |
| [role-scope-regression-check](edge-iot/role-scope-regression-check/SKILL.md) | Test that owners, managers and guests see exactly the sites/devices their role grants, after any auth or key change, with a scope matrix test. | - | routing 4/4, task 1/1 |
| [subnet-route-collision-check](edge-iot/subnet-route-collision-check/SKILL.md) | Detect overlapping LAN subnets, VPN subnet routes and container networks before adding a site to a VPN or relay (many sites use the same 192.168.x.0/24 or 17... | `cidr-overlap.mjs` | routing 4/4, task 1/1 |
| [telemetry-freshness-by-quality](edge-iot/telemetry-freshness-by-quality/SKILL.md) | Measure whether telemetry is really live by the age of the newest good-quality value per point, not by gateway reachability or the newest timestamp of any va... | `freshness.mjs` | routing 4/4, task 1/1 |
| [time-boxed-control-enable](edge-iot/time-boxed-control-enable/SKILL.md) | Design remote control features for physical equipment so control is off by default, enabled per device by an authorised owner for a limited time, reset after... | - | routing 4/4, task 1/1 |
| [webview-app-update-key-migration](edge-iot/webview-app-update-key-migration/SKILL.md) | Make "check for update" and other native features work in a WebView-wrapped mobile app when credentials live in the web part (localStorage) and the web origi... | - | routing 4/4, task 1/1 |

### Debugging method (5)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [d3d12-debug-layer-setup](debugging/d3d12-debug-layer-setup/SKILL.md) | Turn on the Direct3D 12 debug layer, GPU-based validation and DRED on Windows to get actionable errors for device removal (DXGI_ERROR_DEVICE_HUNG/REMOVED), i... | - | routing 4/4, task 1/1 |
| [env-toggle-bisection](debugging/env-toggle-bisection/SKILL.md) | Isolate the cause of a crash, leak or slowdown by switching suspected subsystems off one at a time with environment toggles, confirming each toggle is actual... | - | routing 4/4, task 1/1 |
| [ground-truth-visual-verification](debugging/ground-truth-visual-verification/SKILL.md) | Before concluding that a rendering, UI or graphics fix works, verify the visible output (frame dumps, screenshots) instead of internal counters such as frame... | - | routing 4/4, task 1/1 |
| [hypothesis-ledger-debugging](debugging/hypothesis-ledger-debugging/SKILL.md) | Track debugging hypotheses with their status (open, supported, refuted), the evidence for each and the run that decided it, so the team does not circle back... | - | routing 4/4, task 1/1 |
| [memory-budget-attribution](debugging/memory-budget-attribution/SKILL.md) | Decide whether out-of-memory, device removal or slowdowns are caused by a leak in your component or by the workload exceeding the machine, by measuring your... | - | routing 4/4, task 1/1 |

### Security and privacy (4)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [leaked-secret-response](security-privacy/leaked-secret-response/SKILL.md) | What to do the moment a token, key or password appears where it should not (chat, screenshot, photo, messaging app, shell history, CI log, commit): revoke, r... | - | routing 4/4, task 1/1 |
| [masked-secret-input](security-privacy/masked-secret-input/SKILL.md) | Design steps where a user provides a secret to a script or agent without it entering chat, command lines, history or logs: masked prompts, environment variab... | - | routing 4/4, task 1/1 |
| [public-repo-privacy-gate](security-privacy/public-repo-privacy-gate/SKILL.md) | Before pushing to a public repository, generalise examples and run an automated privacy gate: secrets, IP addresses outside documentation ranges, personal pa... | - | routing 4/4, task 1/1 |
| [secret-free-diagnostics](security-privacy/secret-free-diagnostics/SKILL.md) | Investigate servers, containers and gateways without dumping environment variables, .env files, tokens or keys: use presence checks, hashes, counts and purpo... | - | routing 4/4, task 1/1 |

### LLM apps: routing, tools and evaluation (4)

| Skill | What it does | Scripts | Evals |
| --- | --- | --- | --- |
| [assistant-behavior-regression](llm-apps/assistant-behavior-regression/SKILL.md) | Run a regression suite of 100+ realistic prompts against a tool-using assistant, record which tools really executed, grade answers against expected tools and... | - | not run |
| [privacy-aware-provider-routing](llm-apps/privacy-aware-provider-routing/SKILL.md) | Keep LLM provider routing and model pickers consistent with a data-privacy rule (only providers that do not train on user data may see mail, calendar or heal... | - | not run |
| [served-model-verification](llm-apps/served-model-verification/SKILL.md) | Show and log which model and provider actually answered after automatic selection and failover, so the label in the UI matches reality and cost and quality r... | - | not run |
| [tool-outcome-integrity](llm-apps/tool-outcome-integrity/SKILL.md) | Make an assistant's statements match what its tools really did: HTTP errors from connectors are failed tool results, not success text, and answers that repor... | - | not run |
