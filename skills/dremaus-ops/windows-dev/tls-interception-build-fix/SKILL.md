---
name: tls-interception-build-fix
description: "Recognise and work around TLS interception by antivirus HTTPS scanning or corporate proxies that break docker build, npm/pnpm, pip and git with certificate errors, without disabling verification. Use when you see UNABLE_TO_VERIFY_LEAF_SIGNATURE, SELF_SIGNED_CERT_IN_CHAIN, SEC_E_UNTRUSTED_ROOT, \"unable to verify the first certificate\" or SSL errors only on one machine."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Builds failing behind TLS-intercepting antivirus or proxies

Trust the interceptor's root CA explicitly where needed, or turn interception off with the owner; never set verification off.

## When to use

- TLS errors appear on one developer machine but not in CI.
- Docker builds fail at package installs with certificate errors.

## Procedure

1. Confirm: inspect the certificate chain (`openssl s_client -connect registry.npmjs.org:443 -showcerts` or a browser) and look for the antivirus/proxy issuer.
2. Ask the owner whether HTTPS scanning can be disabled for dev tools; it is their machine and security setting.
3. If it must stay on: export the interceptor root CA (PEM) and provide it to tools: `NODE_EXTRA_CA_CERTS`, `PIP_CERT`/`REQUESTS_CA_BUNDLE`, `git config http.sslCAInfo`.
4. For Docker builds pass it as a build secret and add it to the image trust store only in the build stage; never bake it into production images.
5. Do not use `NODE_TLS_REJECT_UNAUTHORIZED=0`, `--insecure` or `sslVerify=false`.
6. Note in the report that the workaround is machine-specific.

## Pitfalls

- Interception can be re-enabled by antivirus updates; errors return later.
- A test that passes with a workaround does not prove the production image works; build it in CI.

## Verification

- A clean HTTPS request from the tool succeeds with verification on.
- CI build (no interception) also passes.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once. An antivirus HTTPS scanner repeatedly broke git, pnpm and docker builds on one laptop.
