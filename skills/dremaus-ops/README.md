# Dremaus ops skills

25 skills distilled from real Claude Code working sessions (home server,
Cloudflare edge, git/CI, agent orchestration, Windows, web apps, reports, edge IoT,
debugging and privacy). Every example is generalised: no hosts, addresses, names or
customer data from the original sessions.

## How each skill is tested

- **Lint** (`npm run ops:lint`): frontmatter, `name` equals folder, description of at most
  1024 characters with a "Use when" trigger, required sections, resolving links, no
  duplicate names anywhere in the repository, and a valid `evals/evals.json`.
- **Script tests** (`npm run ops:test`): 6 skills ship Node helper scripts without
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
