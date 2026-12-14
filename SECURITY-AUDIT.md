# Security audit & red-team report — TeachLoop platform

**Date:** 14 Dec 2026 · **Scope:** this repository only (TeachLoop root app,
PathQuest `/quest`, Studium, Falsify, Cloudflare security Worker) ·
**Rules:** authorized testing of our own code, locally, no third-party targets.

## Bottom line

The platform is a good security shape for what it is: four static apps, no
backend, no user database, no server-side secrets. Security lives at the
Cloudflare edge (strict CSP with no inline/eval scripts, HSTS, frame denial,
probe blocking, fail-closed Turnstile) and in disciplined DOM handling
(`textContent` in the vanilla apps, React escaping in the SPAs, a hand-written
parser instead of `eval` for maths).

Red-teaming found **one medium defense-in-depth failure** (probe-path blocking
was bypassable) and a handful of low-severity hardening gaps. **All are fixed**
in this change set, with regression tests. After the fixes:

- Worker regression suite: **67 checks pass** (`node cloudflare/security-worker/test.mjs`)
- Live HTTP red-team battery: **57/57 attacks blocked** (`node cloudflare/security-worker/redteam.mjs`)
- Browser attacks under the real Worker CSP: **0 executions** (details below)
- Studium/Falsify vitest suites: **372 pass** (3 widget-map tests fail from concurrent, unrelated in-progress widget work by another agent — no security code involved; all security-relevant suites incl. auth/urlSecurity/mathEval pass); `npm audit`: **0 vulnerabilities** in both apps; secrets scan: **clean**

## Findings (all fixed unless marked “accepted”)

| # | Severity | Finding | Fix |
|---|---|---|---|
| F1 | Medium (defense-in-depth) | Edge probe blocking used literal anchored regexes on the raw path. Bypassed by case (`/.GIT/config`), double slash (`//.git/config`), percent-encoding (`/%2egit/config`, `/.git%2fconfig`), nesting under app prefixes (`/quest/.git/config`, `/studium/.env`), and missed classes (`.dev.vars`, `*.php5`, nested `.svn`). Origin would 404 most probes on Pages, but the layer claimed more than it did and nested paths in a root deploy reach origin logic. | Path normalization (repeated decode, `\`→`/`, slash-collapse, dot-segment resolution, lowercase) + segment-based blocking. Regression battery in `test.mjs` and `redteam.mjs` (probes must 404 with **zero origin hits**). |
| F2 | Low | Turnstile verify endpoint: no token-size cap (unbounded body buffering), no upstream timeout, no hostname binding — a token minted for another site on the same account would pass. | 4096-char token cap (400), 5s `AbortSignal.timeout`, reject when `siteverify` returns a different `hostname` (403). Fail-closed behavior otherwise unchanged. |
| F3 | Low | `security.txt` Canonical hardcoded to `https://example.com/...` — wrong canonical metadata on every real domain. | Canonical derived from the request origin. ⚠️ **Ops TODO remains:** replace the placeholder contact mailbox before launch. |
| F4 | Low | Immutable caching matched any `/assets/*.js` URL, so a 404/error at an unhashed asset URL could be cemented for a year. | Immutable only for content-hashed bundles (`/assets/<name>-<hash6+>.<ext>`). |
| F5 | Low | Studium accepted any structurally-valid Google claim set: hand-forged `alg:none` tokens with no/wrong issuer, wrong audience, or `email_verified:false` bootstrapped a local session. | Claim hygiene in `decodeGoogleCredential`: issuer must be Google, audience must match when a client ID is configured, explicitly unverified email rejected. **Residual (accepted, documented):** this is not signature verification — with no server there is nobody to verify against, and anyone with the browser profile can edit `localStorage` directly. Data never leaves the device. |
| F6 | Low | Studium Settings “Test connection” sent the Bearer key via a fetch site that relied on `saveAi()`’s mode check rather than validating at the fetch itself. | Explicit `isSafeApiBaseUrl` re-check at the fetch site (defense in depth, mirrors the Tutor path). |
| F7 | Low | `loadAi()` spread persisted JSON straight into AI settings (any types/lengths). | Field allowlist with type checks, enum mode, and length caps. |
| F8 | Low | Unbounded text inputs fed quadratic substring searches (`extractExpression`, `findEquation`) and unbounded persisted state — a pasted blob could freeze the tab (self-DoS) and bloat storage. TeachLoop custom notes had no length bound at all. | Caps: expression/equation search refuses >5,000 chars, Tutor send capped at 10,000, TeachLoop custom notes capped at 20,000 in the handler (plus `maxlength`; programmatic sets bypass `maxlength`, hence the handler check), Quest teach box 2,000. |
| F9 | Info | `Permissions-Policy` left `serial`/`midi`/`display-capture` at browser defaults; Studium `_headers` had no `sw.js` cache rule; Quest trusted persisted value types. | All three locked down/coerced (Worker + every `_headers` kept in parity). |

## Attacks that were tried and held (evidence)

### Live HTTP battery against the Worker (`redteam.mjs`, 57 checks)

19 probe-path variants (F1) · per-app header assertions for all four apps
(strict CSP, no `unsafe-inline`/`unsafe-eval` in `script-src`, clickjacking
denied via `frame-ancestors 'none'` **and** `X-Frame-Options: DENY`, `nosniff`,
`no-referrer`, COOP/CORP, locked Permissions-Policy, no `Server` fingerprint) ·
method tampering (POST/DELETE/PUT on static and verify paths) · Turnstile abuse
(unconfigured 501, empty/malformed/100k-char tokens 400) · cache rules
(HTML/SW `no-cache`, hashed bundle immutable, unhashed asset **not** immutable) ·
encoded path traversal refused at origin · CRLF header injection (no injected
header) · Host-header spoof cannot obtain Studium's looser CSP · HSTS only on HTTPS.

### Browser attacks under the production CSP (TeachLoop + PathQuest, served through the real Worker)

| Attack | Result |
|---|---|
| Custom-notes paste: `<img onerror>`, `<svg onload>`, `"><script>`, `<iframe srcdoc>`, `<math><mtext><script>`, `javascript:` anchor, `<body onload>` | Rendered as visible text; **0 hostile elements** in source view, brain map, or chat; no execution |
| Teach message carrying the same payloads (echo/bubble path) | Text only; no `<img>/script/iframe` nodes created |
| Poisoned `localStorage` (session title/gaps = payloads), then reload | Stored payloads rendered as literal text in “Nova's memory”; `window.__pwned` never set |
| Inline `<script>` element appended to `<head>` | Blocked by CSP (`script-src 'self'`, no inline) — did not execute |
| Markup `onerror="…"` via `innerHTML` | Blocked by CSP — did not execute (a handler assigned via already-running JS is a different trust level: that requires code execution first) |
| Same-origin `<iframe>` clickjacking attempt | Blocked (`X-Frame-Options: DENY` + `frame-ancestors 'none'`); framed document inaccessible |
| 75,000-char custom notes set programmatically (bypasses `maxlength`) | Handler cap rejects with guidance; no render/storage blowup |
| PathQuest poisoned store (`xp` = payload string, `hearts` = object, negative gems…) | Types coerced to safe numbers; no execution, no `<img>` created |

### Code-level batteries

- **Maths evaluator** (`mathEval`): `alert(1)`, `1; process.exit()`, `constructor`,
  `__proto__`, template/quoted strings, deep nesting, `9^9^9` overflow, 90-deep
  unary chains → all rejected, no hangs; legitimate arithmetic still evaluates.
  The evaluator is a tokenizer + recursive-descent parser — no `eval`/`Function`
  anywhere in the repo (grep-verified, along with no `dangerouslySetInnerHTML`,
  `document.write`, `postMessage` handlers, `window.open`, or `javascript:` hrefs).
- **BYOK URL guard**: `@`/userinfo confusion (`https://api.openai.com@evil…`,
  `http://localhost%09@evil…`), loopback lookalikes (`localhost.`, `[::ffff:127.0.0.1]`),
  and scheme smuggling (`data:`, `blob:`, `//evil…`) all rejected. Hex/decimal IPv4
  spellings (`0x7f.0.0.1`, `2130706433`) canonicalize to `127.0.0.1` under the WHATWG
  URL parser that both the guard and `fetch` share — they genuinely reach loopback
  only, so allowing them is correct, not a bypass.
- **Dependencies/secrets**: `npm audit` reports 0 vulnerabilities for Studium and
  Falsify; regex secrets scan (keys, tokens, private-key blocks) clean; no source
  maps in `dist/`; `.gitignore` covers `.env*`/`.dev.vars`/`.wrangler`.

## Round-2 red team (lead self-attack)

Two delegated hacker subagents were launched (vanilla + React surfaces);
both failed provider-side with routing errors before producing results,
so the lead executed the same batteries directly, with reproduced
output for every claim.

**Worker probe normalization v2** (`normalizePath`): NFKC folding
(fullwidth `／．` → `/ .`), `;matrix` params stripped per segment,
trailing dots/spaces trimmed, NUL → separator, byte-wise ASCII fallback
decode when malformed escapes make `decodeURIComponent` throw, and
overlong UTF-8 collapse (`%c0%ae` → `.`, `%c0%af` → `/`). Blocked
segments extended: `wrangler.toml`, `package.json`, `package-lock.json`,
`.npmrc`, `.ds_store`, `wp-json`/`wp-signup`/`wp-activate`; blocked
suffixes extended with `.bak/.old/.orig/.swp/.swo` and trailing `~`.
Endpoint twins (`security.txt`, `turnstile-verify`) now route on the
normalized path. **Turnstile seam fixed**: `success:true` with a missing
hostname previously returned 200 — success now requires
`hostname === request hostname` exactly (missing/case/port/trailing-dot
variants all 403). Worker suite: 81 checks pass; HTTP battery 57/57.

**TeachLoop storage hardening**: `loadSessions()` trusted raw parsed
JSON — poisoned shapes (`null`, `"abc"`, `[null,42]`) threw inside
`renderReturns`/`upsertSession` and bricked the page on every load until
storage was cleared (self-inflicted persistent DoS). It now coerces to
an array of plain objects. Verified by executing the shipped function
(extracted from `js/app.js`) against 8 poison shapes in a vm.
**Quest**: `iconSVG` lookup now uses `hasOwnProperty` guards
(`__proto__`/`constructor` names previously stringified inherited
values into the SVG — cosmetic, now clean).

**Studium auth**: `email_verified` present-but-not-`true` now rejects
(string `"false"` and `0` previously passed the `=== false` check;
regression cases added to `auth.test.ts`).

**Verified holds (round 2)**: engine/`genericIdeasFromText` ≤23 ms on
200 KB pathological inputs (word/no-space/connector/punctuation/unicode
floods); misconception regexes bounded with no `/g` statefulness; the
connector-count loop cannot spin (no empty connector); `sanitizePersisted`
is pollution-safe at every nesting level and its schema-throw is caught
by `importData`; 500 seeded fuzz cases across `extractExpression` /
`classifyIntent` / `summarizeText` — no throws, no hangs; `loadSession`
coerces `avatarUrl`; service worker is same-origin GET-only with
network-first navigations; the BYOK `${base}/chat/completions` concat
seam can only add path/query/fragment on the configured host (the
`isSafeApiBaseUrl` guard and WHATWG `fetch` parse identically); malformed
`HOST_APP_MAP` values never throw; origin-set CSP/`Server` headers are
overwritten/stripped; empty-body 204/304 pass through cleanly.
(`unsafe-inline` appears only in `style-src`, by design.)

**Dist note**: current Studium `dist/` bundles were built without
`VITE_GOOGLE_CLIENT_ID` (only `.env.example` exists), so the entire
Google sign-in path — including `decodeGoogleCredential` — is compiled
out by dead-code elimination. That is why `email_verified` is absent
from the bundle; it is not staleness. Configure the client ID at build
time to ship Google sign-in (with F5 + round-2 fixes from `src/`).

## Residual risks (accepted, documented in SECURITY.md)

- Studium sign-in is local-session bootstrap only (see F5); BYOK API keys live in
  `localStorage` and `connect-src https:` is intentionally broad for user-chosen
  providers — the strict `script-src` is the wall protecting them.
- Teach Score / Quest XP are client-side by design and gameable (keyword stuffing,
  editable storage). Never attach prizes/rankings without server verification.
- Chrome voice recognition sends audio to Google (Web Speech API behaviour, disclosed in-product).
- Committed `dist/` bundles exist in git — rebuild before deploying from a checkout.
- HSTS `preload` is a long-lived commitment; do not remove it casually.
- `security.txt` contact mailbox is still a placeholder (F3 ops TODO).

## Reproduce

```bash
node cloudflare/security-worker/test.mjs    # 81 offline Worker checks
node cloudflare/security-worker/redteam.mjs # 57 live HTTP attack checks (exit 1 on any success)
cd studium && npx vitest run                # incl. auth/urlSecurity/mathEval red-team cases
cd falsify && npx vitest run
npm audit                                   # in studium/ and falsify/ — expect 0
```
