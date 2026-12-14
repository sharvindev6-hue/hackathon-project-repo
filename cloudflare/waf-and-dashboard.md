# Cloudflare dashboard hardening — exact steps & WAF rules

Companion to [`../SECURITY.md`](../SECURITY.md). Replace `example.com`
with your zone everywhere. Order matters only where noted. Everything
here is available on the **free** plan unless marked otherwise; where a
plan limit can bite (rate-limiting rule count), the fallback is noted.

## 1. SSL/TLS (zone → SSL/TLS)

| Setting | Value | Why |
|---|---|---|
| Encryption mode | **Full (Strict)** | Origin (Pages) cert is verified; nothing cleartext between Cloudflare and Pages |
| Always Use HTTPS | **On** | HTTP → HTTPS redirect at the edge (defense under HSTS) |
| Minimum TLS version | **TLS 1.2** | No legacy protocol downgrade |
| Opportunistic Encryption | On | — |
| Automatic HTTPS Rewrites | **Off** | The CSP `upgrade-insecure-requests` already upgrades subresources; rewrites on + Worker can cause redirect loops |
| HSTS (dashboard) | **Off** | The Worker and `_headers` already send HSTS. Duplicated HSTS headers are a misconfiguration — one owner only |

## 2. Security settings (zone → Security)

- **Security Level**: Medium (High can false-positive school/shared IPs;
  Bot Fight Mode below carries the bot load).
- **Challenge Dubious IPs**: On.
- **Browser Integrity Check**: On (Security → Settings).
- **Bot Fight Mode**: On (Security → Bots, free plan). Managed bot
  challenges at the edge; our apps need no JS challenges of their own.
- **Disable "Always Online" caching weirdness**: n/a for Pages.

## 3. WAF custom rules (Security → WAF → Custom rules → Create rule)

Create in this order; first match wins.

### Rule 1 — `block-probe-paths` (Block)

Expression (edit field):

```
(http.request.uri.path contains ".git") or (http.request.uri.path contains ".env") or (http.request.uri.path contains "/node_modules/") or (http.request.uri.path contains "wp-") or (http.request.uri.path matches "\\.(php|phtml|asp|aspx|jsp|cgi|sh)$") or (http.request.uri.path contains "server-status")
```

Action: **Block**. (The Worker already 404s these; this is the second,
independent layer if the Worker is ever unbound.)

### Rule 2 — `block-empty-ua` (Block)

```
(http.user_agent eq "")
```

Action: **Block**. Browsers and legit clients always send a UA.

### Rule 3 — `rate-limit-turnstile-verify` (Rate limiting)

Rate limiting rules live under Security → WAF → Rate limiting rules.
(Plan note: rule-count limits vary by plan. If you only get one free
rule, spend it here — it protects the one state-changing endpoint.)

- When: `(http.request.uri.path eq "/__security/turnstile-verify")`
- Characteristics: IP address
- Requests: **10 per 10 seconds** → Action: **Block**, duration 10s,
  response 429.

If you later add any real API/auth endpoint (e.g. a token-verification
Worker route), give it the same treatment with a tighter budget
(e.g. 5/min/IP) — credential endpoints are the #1 rate-limit target.

### Managed rulesets (Security → WAF → Managed rules)

- **Cloudflare Managed Ruleset**: On (all rules, Block action).
- **Cloudflare OWASP Core Ruleset**: On. Default sensitivity Medium is a
  good start; if it ever flags a legit lesson payload (rare — our apps
  send no form data to the edge), set the offending rule to *Simulate*
  from its tag rather than disabling the ruleset.

## 4. Turnstile (Dash → Turnstile → Add widget)

1. Widget name `platform`, domains: each app domain/subdomain.
2. Site key → `VITE_TURNSTILE_SITE_KEY` build env for Studium (and any
   app that grows a form).
3. Secret → `npx wrangler secret put TURNSTILE_SECRET_KEY` in
   `cloudflare/security-worker/`. Never commit it, never put it in
   `VITE_*` (anything `VITE_` is shipped to browsers).
4. Until step 3 is done the endpoint returns HTTP 501 and
   `{success:false}` — clients must treat anything but `success:true`
   as "deny". It fails closed by design.

## 5. Optional, high-value extras

- **Zero Trust / Access** (free to 50 users): put a staging hostname
  (e.g. `staging.example.com`) behind Access with your email SSO, so
  previews are never public. Never Access-gate the production apps —
  students must reach them frictionlessly.
- **Authenticated Origin Pulls / mTLS**: only relevant with a non-Pages
  origin; Pages terminates TLS upload-side already. Skip.
- **Logpush / Workers Logs**: the security Worker has
  `[observability] enabled = true`; skim Workers Logs weekly for 404
  spikes on probe paths (your early-warning that scanning is happening).

## 6. Verify from the shell

```bash
D=https://example.com
curl -sI $D | grep -iE 'HTTP/|content-security-policy|strict-transport|x-content-type|referrer-policy|permissions-policy|cross-origin'
curl -sI $D/.git/config | head -1                       # expect 404
curl -sI $D/.env | head -1                              # expect 404
curl -s $D/.well-known/security.txt
curl -s -X POST $D/__security/turnstile-verify -H 'Content-Type: application/json' -d '{}'   # 400 (or 501 until secret set) — never 200 without a valid token
curl -sI $D/studium/assets/ 2>/dev/null | head -1       # sanity only
```

Then run the same checks on each app subdomain and grade every origin at
<https://securityheaders.com> (target: **A** on all four).

## 7. What NOT to do

- Don't add Page Rules / Transform Rules that strip or duplicate the
  Worker's security headers — one owner per header (see §1 HSTS note).
- Don't loosen CSP to `"script-src 'self' 'unsafe-inline' https:"` to fix
  a console error. Read the violation, add the one exact host the app
  legitimately needs (Worker + `_headers` together, `test.mjs` enforces
  parity), and re-test.
- Don't put the Turnstile secret, a Google client *secret* (GIS needs
  only the public client ID), or any BYOK provider key into Pages build
  env vars — build env is public by definition.
