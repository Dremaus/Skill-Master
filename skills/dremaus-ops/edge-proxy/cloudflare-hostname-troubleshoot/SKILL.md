---
name: cloudflare-hostname-troubleshoot
description: "Debug Cloudflare Tunnel public hostnames that return 530, error 1016, 502 or the wrong site, and separate local DNS caching from real misconfiguration. Use when \"error 1016 origin DNS\", \"530\", a new subdomain works for others but not for you, or a route was saved but the DNS record is missing."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Troubleshooting tunnel hostnames and DNS

Check the edge, the DNS record and the origin separately, from a resolver you trust.

## When to use

- A newly added tunnel hostname does not load.
- Some hostnames work and one does not.

## Procedure

1. Query the authoritative DNS directly: `dig +short <host> @<zone-ns>` should return the proxied CNAME/edge IPs.
2. Bypass local cache: `curl -sv --resolve <host>:443:<edge-ip> https://<host>/` from the dev machine, or test from the server itself.
3. 1016/530 with no DNS record: delete the public hostname route and add it again; re-saving often does not recreate the record.
4. 502: the tunnel reached the origin service but it refused; check the service URL in the route (scheme, port, container name) and the proxy logs.
5. Wrong site: the reverse proxy has no matching host block; check the Host header routing.
6. Record each finding with the command output that proved it.

## Pitfalls

- A router or OS negative DNS cache keeps returning NXDOMAIN for minutes; do not "fix" a working config because of it.
- Mixing the tunnels page of different products/dashboards; use the account tunnels page.

## Verification

- Authoritative DNS has the record.
- `curl --resolve` shows the expected status and content marker.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live. One hostname stayed at 530/1016 until its route was deleted and re-created.
