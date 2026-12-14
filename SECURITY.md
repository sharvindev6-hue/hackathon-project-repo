# Security — Cloudflare edge hardening for the whole platform

Every app in this repo is static (no backend, no user database, nothing to
`npm audit` your way out of): **TeachLoop** (repo root), **PathQuest**
(`/quest`), **Studium** (`studium/`, Vite/React), **Falsify** (`falsify/`,
Vite/React). Security therefore lives at the **Cloudflare edge**: TLS/WAF/
DDoS in front, strict browser policies on every response, and zero secrets
in the client. This file is the map; `cloudflare/waf-and-dashboard.md` has
the exact dashboard clicks and WAF expressions.

> Service note: a service finder recommended Vercel for this stack, but
> Cloudflare was the explicit choice here — and it fits: Pages hosts static
> apps with `_headers`/`_redirects` natively, and the Worker/WAF/Turnstile
> pieces below are all first-party Cloudflare. Sign-up:
> https://dash.cloudflare.com/sign-up

## Layers (defense in depth)

| Layer | Where | What it stops |
|---|---|---|
| **TLS + HSTS** | Cloudflare SSL (Full Strict) + `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` from the Worker/`_headers` | Downgrade/MITM; forces HTTPS for 2 years incl. subdomains |
| **Content-Security-Policy** | Per-app CSP (Worker source of truth, mirrored in each app's `_headers`) — `script-src 'self'` with **no** `unsafe-inline`/`unsafe-eval`, `default-src 'self'`, `object-src/base-uri 'none'`, `frame-ancestors 'none'`, `upgrade-insecure-requests` | XSS execution, plugin content, clickjacking, mixed content — even if a bug injects markup, the browser refuses to run it |
| **Other headers** | `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, restrictive `Permissions-Policy` (camera/geolocation/payment/USB off; microphone only where voice teaching needs it), COOP/CORP isolation | MIME sniffing, referrer leaks, tapjacking, unwanted device access, cross-origin embedding |
| **Edge probe blocking** | Worker returns bare 404 for `/.git/*`, `/.env*`, `/node_modules/*`, `*.php`, `wp-*`, `*.map`, `/server-status` before any origin hit. Matching runs on a **normalized** path (repeated percent-decoding, backslash/slash folding, duplicate-slash collapse, dot-segment resolution, lowercasing) and is **segment-based**, so `/.GIT/config`, `//.git/config`, `/%2egit/config` and `/studium/.env` cannot slip past (red-team regression battery in `cloudflare/security-worker/redteam.mjs`); WAF rules in the dashboard repeat this as a second layer | Scanner noise and secret-file fishing |
| **WAF + bot management** | Dashboard: Cloudflare Managed Ruleset + OWASP CRS, Bot Fight Mode, Browser Integrity Check, rate limiting (see `cloudflare/waf-and-dashboard.md`) | OWASP Top-10 payloads, bots, credential-stuffing and abuse floods |
| **Turnstile** | `POST /__security/turnstile-verify` in the Worker, fail-closed (501 until `TURNSTILE_SECRET_KEY` is set); tokens capped at 4096 chars, verification times out after 5s, and a token minted for a different hostname is rejected; CSP pre-allows `challenges.cloudflare.com` | Bot form abuse when a gated action is added — invisible to humans, no CAPTCHA puzzles |
| **Cache discipline** | Worker: content-hashed bundles (`/assets/<name>-<hash>.<ext>`) immutable only — arbitrary `/assets/` URLs (including 404s) are never cemented for a year; HTML, `sw.js`, manifest `no-cache` (also in Studium's `_headers`) | Stale-code serving after a security fix; service-worker cache poisoning window |
| **App layer** | React's default escaping (no `dangerouslySetInnerHTML` anywhere); vanilla apps put user text in via `textContent`; Studium BYOK URLs validated HTTPS-only (`src/lib/urlSecurity.ts`, red-team tested against `@`/userinfo, loopback-lookalike and scheme-confusion tricks) so an API key can never be sent over plaintext HTTP; Google credential claims checked (issuer, audience when configured, `email_verified`) before a local session is bootstrapped; persisted AI settings sanitized on load; tutor/math parser inputs size-bounded | DOM XSS, key-in-cleartext, forged local session, parser CPU exhaustion |
| **No secrets in repo/client** | `.gitignore` covers `.env*`, `.dev.vars`, `.wrangler/`; the only secret in the whole design is `TURNSTILE_SECRET_KEY`, set with `wrangler secret put` | Credential leakage via git |

### Per-app CSP differences (the only places they differ)

| App | script-src extras | connect-src | frame-src | img-src extras | microphone |
|---|---|---|---|---|---|
| TeachLoop | — | `'self' https://www.google.com` (Chrome speech recognition) | `'none'` | — | `(self)` |
| PathQuest | — | `'self'` | `'none'` | — | `()` |
| Falsify | — | `'self'` | `'none'` | — | `()` |
| Studium | `accounts.google.com`, `challenges.cloudflare.com` | `'self' https:` (user-chosen BYOK provider; never `http:`) | Google GIS + Turnstile | `lh3.googleusercontent.com` (Google avatars), `picsum.photos` + `fastly.picsum.photos` (homepage photo + its redirect target) | `()` |

All apps: Google Fonts (`fonts.googleapis.com` CSS, `fonts.gstatic.com`
files) and `style-src … 'unsafe-inline'` **for styles only** — the vanilla
HTML uses inline `style=` attributes and React sets style properties.
Script-src has no inline allowance anywhere; that asymmetry is deliberate.

## Deploy on Cloudflare

### 1. Cloudflare Pages — one project per app

| Project | Root directory | Build command | Output |
|---|---|---|---|
| teachloop | repo root (`/`) | — (static) | `/` |
| pathquest (optional, separate) | `quest` | — (static) | `/` |
| studium | `studium` | `npm run build` | `dist` |
| falsify | `falsify` | `npm run build` | `dist` |

`_headers` ship with each deploy (root `_headers` for TeachLoop+PathQuest,
`quest/_headers` for a Quest-only project, `public/_headers` in the Vite
apps — Vite copies `public/` into `dist/`). SPA fallback for the Vite apps
is `public/_redirects` (`/* /index.html 200`), replacing the old
`vercel.json` rewrites (removed).

### 2. Security Worker (recommended)

```
cd cloudflare/security-worker
npx wrangler login
# edit wrangler.toml: routes for your zone(s)
npx wrangler secret put TURNSTILE_SECRET_KEY   # optional, enables step 4
npx wrangler deploy
node test.mjs                                   # offline smoke tests
```

Routes are commented in `wrangler.toml`. If each app gets its own
subdomain, set `HOST_APP_MAP` there so the Worker applies the right CSP
by hostname; otherwise it detects the app by path prefix
(`/studium/`, `/falsify/`, `/quest/`). Pages-only deploys (skip the
Worker) still get the full header set from `_headers` — you lose only the
probe blocking, `security.txt`, caching rules, and Turnstile endpoint.

### 3. Dashboard hardening

Follow `cloudflare/waf-and-dashboard.md` **exactly once**: SSL Full
(Strict), Always HTTPS, min TLS 1.2, Automatic HTTPS Rewrites **off**,
dashboard HSTS **off** (the Worker/`_headers` own it — two HSTS headers
is a bug), WAF managed + OWASP rulesets, Bot Fight Mode, Browser
Integrity Check, and the rate-limit rule. ~10 minutes, mostly toggles.

### 4. Turnstile (when you add a gated action)

1. Dash → Turnstile → Add widget for your domain; copy the site key.
2. Render it (Studium snippet):

```tsx
// loads https://challenges.cloudflare.com/turnstile/v0/api.js (CSP-ready)
<div className="cf-turnstile" data-sitekey={import.meta.env.VITE_TURNSTILE_SITE_KEY} />
```

3. On submit, POST the token: `fetch("/__security/turnstile-verify", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({token})})` and proceed only on `{success:true}`. The Worker verifies server-side against Cloudflare and fails closed on any error.

## Verify

```bash
curl -sI https://YOUR-DOMAIN/ | grep -iE 'content-security|strict-transport|x-content|referrer|permissions-policy'
curl -sI https://YOUR-DOMAIN/.git/config | head -1          # HTTP/2 404
curl -s https://YOUR-DOMAIN/.well-known/security.txt
node cloudflare/security-worker/test.mjs                     # offline smoke tests
node cloudflare/security-worker/redteam.mjs                  # 57 live attack checks
```

The red-team/audit results — attacks attempted against the Worker,
the math evaluator, URL guard, auth decoder, and the running apps in
a browser, with findings and fixes — are in
[`SECURITY-AUDIT.md`](SECURITY-AUDIT.md).

Send `https://YOUR-DOMAIN/` through <https://securityheaders.com> — every
app should grade **A**.

## Honest residual risks (Cloudflare does not fix these)

- **Studium sign-in is client-side only.** Google's ID token is decoded in
  the browser to bootstrap a local session (`studium/src/lib/auth.ts`
  documents this); there is no server to verify it against. Claim
  hygiene (issuer/audience/`email_verified`/expiry) stops casually
  forged `alg:none` tokens, but it is **not** signature verification —
  anyone with access to this browser profile can still mint a local
  session or edit `localStorage` directly. Study data never leaves the
  device, so the blast radius is "someone with access to this browser
  profile can open another local workspace." For real accounts, verify
  tokens server-side (a Worker + D1/KV would slot into the same Worker
  file) — see `studium/AUTH.md`.
- **Studium `connect-src https:` is deliberately broad** (user-chosen
  BYOK providers). If an XSS ever landed, exfiltration to any HTTPS
  host would be allowed; the strict `script-src` + React escaping are
  the walls that must never fall. Tighten per-provider if BYOK ever
  becomes a fixed allowlist.
- **Game/score integrity is client-side by design.** TeachLoop's Teach
  Score and PathQuest's XP/hearts live in the learner's own browser
  (`localStorage` is editable; keyword-stuffing can inflate coverage).
  There is no server leaderboard to protect — do not wire prizes or
  rankings to these values without server-side verification.
- **Committed `dist/` bundles** under `studium/` and `falsify/` are
  build artifacts tracked in git. Rebuild before deploying from a
  checkout, or a stale bundle could be served thinking it is current
  (Worker `no-cache` on HTML limits, but does not remove, this risk).
- **BYOK API keys live in `localStorage`.** Any successful XSS could read
  them — which is why script-src is strict and the vanilla apps use
  `textContent`. Treat keys as disposable; the app already validates that
  they only ever travel to HTTPS endpoints.
- **Chrome voice teaching sends audio to Google** for recognition (Web
  Speech API behaviour, called out in TeachLoop's UI copy). Typing never
  leaves the device; nothing is stored server-side by these apps at all.
- **HSTS `preload`** is a long-lived commitment: only keep it once *every*
  subdomain is HTTPS-only, forever. Removing it later takes months.
- Update the placeholder contact in `cloudflare/security-worker/src/index.js`
  (`SECURITY_TXT`) and the WAF doc's domain, and bump its `Expires:` yearly.

## Round-2 hardening (follow-up red team)

- Edge probe normalization now also folds Unicode (NFKC), strips
  `;matrix` params and trailing dots/spaces, collapses overlong UTF-8
  encodings and NUL bytes, and blocks deploy-config files
  (`wrangler.toml`, `package.json`, `.npmrc`) and backup artifacts
  (`.bak`, `~`, `.swp`) at the edge.
- Turnstile verification requires the returned `hostname` to match the
  request host exactly — a missing hostname is now a rejection, not a
  pass.
- TeachLoop session storage is shape-coerced on load, so corrupted or
  hostile `localStorage` values degrade to an empty list instead of
  breaking the page.
- Studium Google sign-in rejects any credential whose `email_verified`
  claim is present but not the boolean `true` (string/number encodings
  previously slipped through).

## Reporting

`/.well-known/security.txt` on each domain (served by the Worker) — update
the monitored mailbox there before public launch.
