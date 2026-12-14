/**
 * Platform security Worker — the Cloudflare edge layer for every app in
 * this repo (TeachLoop at the root, PathQuest in /quest, Studium and
 * Falsify as Vite SPAs).
 *
 * Deploy it on your zone routes (see wrangler.toml) in front of the
 * Cloudflare Pages origins, or bind it to the Pages project. It is the
 * single source of truth for security headers; the per-app `_headers`
 * files in this repo mirror these exact values so a Pages-only deploy
 * (no Worker) is still hardened. Keep the two in sync.
 *
 * What it does, on every request:
 *  1. Blocks scanner/probe paths (.git, .env, node_modules, *.php…)
 *     with a bare 404 before they ever reach the origin.
 *  2. Serves /.well-known/security.txt.
 *  3. Handles POST /__security/turnstile-verify (fail-closed; 501 until
 *     TURNSTILE_SECRET_KEY is set — see SECURITY.md).
 *  4. Adds defense-in-depth headers: a strict per-app Content-Security-
 *     Policy (no `unsafe-inline`/`unsafe-eval` for scripts), HSTS,
 *     nosniff, frame denial, Referrer-Policy, a restrictive
 *     Permissions-Policy, and COOP/CORP isolation.
 *  5. Sets sane caching: immutable for hashed Vite assets, no-cache for
 *     HTML/the service worker so security fixes ship immediately.
 *
 * App detection (CSP differs per app, minimally):
 *  - env.HOST_APP_MAP: JSON var mapping hostname -> app name, for when
 *    each app lives on its own subdomain, e.g.
 *    {"studium.example.com":"studium","example.com":"teachloop"}
 *  - otherwise by path prefix: /studium/*, /falsify/*, /quest/*
 *  - otherwise: teachloop (the repo-root app).
 */

const FONTS = "https://fonts.googleapis.com";
const FONT_FILES = "https://fonts.gstatic.com";

function csp({ scriptSrc, connectSrc, frameSrc, imgSrc }) {
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    `img-src ${imgSrc}`,
    "font-src 'self' data: " + FONT_FILES,
    // 'unsafe-inline' for styles only: the vanilla apps use inline style
    // attributes and React sets style properties. Script-src stays strict
    // (no inline/eval), which is the XSS wall that matters.
    `style-src 'self' ${FONTS} 'unsafe-inline'`,
    "media-src 'self' blob: data:",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export const CSP_BY_APP = {
  // Repo-root vanilla app. connect-src includes www.google.com because
  // Chrome's server-based SpeechRecognition talks to Google from the
  // browser process; typing works everywhere regardless.
  teachloop: csp({
    scriptSrc: "'self'",
    connectSrc: "'self' https://www.google.com",
    frameSrc: "'none'",
    imgSrc: "'self' data: blob:",
  }),
  // Vanilla app, speechSynthesis only (no recognition, no fetch).
  quest: csp({
    scriptSrc: "'self'",
    connectSrc: "'self'",
    frameSrc: "'none'",
    imgSrc: "'self' data: blob:",
  }),
  // Vite/React SPA. No network calls at all — strictest policy.
  falsify: csp({
    scriptSrc: "'self'",
    connectSrc: "'self'",
    frameSrc: "'none'",
    imgSrc: "'self' data: blob:",
  }),
  // Vite/React SPA + Google Identity Services (script + One Tap iframe,
  // Google avatar images) + user-configured BYOK AI providers.
  // connect-src https: (never http:) because the provider base URL is
  // user-chosen; src/lib/urlSecurity.ts additionally enforces HTTPS-only
  // before any key is sent. Turnstile hosts are pre-allowed so enabling
  // it needs no CSP change.
  studium: csp({
    scriptSrc: "'self' https://accounts.google.com https://challenges.cloudflare.com",
    connectSrc: "'self' https:",
    frameSrc: "https://accounts.google.com https://challenges.cloudflare.com",
    // picsum.photos (+ its fastly.picsum.photos redirect target) is the
    // decorative homepage photo in studium/src/features/Homepage.tsx.
    // img-src only — images cannot script or connect out.
    imgSrc: "'self' data: blob: https://lh3.googleusercontent.com https://picsum.photos https://fastly.picsum.photos",
  }),
};

const MICROPHONE_BY_APP = {
  teachloop: "(self)", // Web Speech Recognition is the core interaction
  quest: "()",
  falsify: "()",
  studium: "()",
};

export function appForRequest(url, env = {}) {
  if (env.HOST_APP_MAP) {
    try {
      const map = JSON.parse(env.HOST_APP_MAP);
      const byHost = map[url.hostname];
      if (byHost && CSP_BY_APP[byHost]) return byHost;
    } catch {
      // Malformed HOST_APP_MAP: fall through to path detection.
    }
  }
  // Normalized first-segment match: case-insensitive and immune to
  // percent-encoding / duplicate slashes (/%73tudium/, //studium/).
  const first = normalizePath(url.pathname).split("/").filter(Boolean)[0];
  if (first === "studium") return "studium";
  if (first === "falsify") return "falsify";
  if (first === "quest") return "quest";
  return "teachloop";
}

// Paths that must never exist on a production origin. Blocking them at
// the edge (404, no origin hit) also stops log noise from scanners.
// The check runs on a NORMALIZED path: percent-decoded repeatedly (so
// /%2egit/ and double-encoded variants collapse), backslashes turned
// into slashes, duplicate slashes collapsed, dot segments resolved,
// lowercased. Without this, /.GIT/config, //.git/config,
// /quest/.git/config and /%2egit/config all slipped past a literal
// anchored regex (verified by redteam.mjs). Matching is segment-based,
// so probes nested under an app prefix (/studium/.env) are caught too.
// Round 2 (worker2 battery): NFKC folding (fullwidth ／． -> /.),
// `;matrix` params stripped per segment (/.git;/config, /studium;/),
// trailing dots/spaces trimmed (/.git./config — Windows/IIS style),
// NUL bytes turned into separators (/.git%00/config), and a byte-wise
// ASCII fallback decode when a malformed escape (/%ff%2egit/) makes
// decodeURIComponent throw — the encoded dot must still collapse.
export function normalizePath(pathname) {
  let p = String(pathname ?? "");
  // Overlong UTF-8 percent-encodings (/%c0%ae = '.', /%c0%af = '/') are
  // invalid UTF-8 that decodeURIComponent rejects, but legacy origin
  // decoders (IIS6-style) accept them. Collapse any 2-byte overlong
  // sequence that decodes below U+0080 before the main decode loop.
  p = p.replace(/%c([01])%([0-9a-fA-F]{2})/g, (m, hi, lo) => {
    const code = ((parseInt(hi, 16) & 0x1f) << 6) | (parseInt(lo, 16) & 0x3f);
    return code < 128 ? String.fromCharCode(code) : m;
  });
  for (let i = 0; i < 3; i++) {
    try {
      const decoded = decodeURIComponent(p);
      if (decoded === p) break;
      p = decoded;
    } catch {
      const fallback = p.replace(/%([0-9a-fA-F]{2})/g, (m, hex) => {
        const code = parseInt(hex, 16);
        return code < 128 ? String.fromCharCode(code) : m;
      });
      if (fallback === p) break;
      p = fallback;
    }
  }
  p = p.normalize("NFKC").replace(/\\/g, "/").replace(/\0/g, "/").toLowerCase();
  const segments = [];
  for (const rawSeg of p.split("/")) {
    const seg = rawSeg.split(";")[0].trim();
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      segments.pop();
      continue;
    }
    const cleaned = seg.replace(/\.+$/, "");
    if (cleaned === "") continue; // "..." etc: treat like a dot segment
    segments.push(cleaned);
  }
  return "/" + segments.join("/");
}

const BLOCKED_SEGMENTS = new Set([
  ".git",
  ".aws",
  ".svn",
  ".hg",
  ".wrangler",
  "node_modules",
  "server-status",
  "wp-admin",
  "wp-login",
  "wp-content",
  "wp-includes",
  "wp-json",
  "wp-signup",
  "wp-activate",
  // Deploy/config files that must never be web-readable (root-deploy
  // topology puts every app's files under one origin).
  "wrangler.toml",
  "package.json",
  "package-lock.json",
  ".npmrc",
  ".ds_store",
]);

// Source maps (.map) are not published to production; neither are
// server-side script extensions on a static origin. Backup/editor
// artifacts (.bak/.old/~/.swp) likewise never ship.
const BLOCKED_SUFFIX = /\.(php\d*|phtml|asp|aspx|jsp|cgi|sh|map|bak|old|orig|swp|swo)$|~$/;

export function isBlockedPath(pathname) {
  const normalized = normalizePath(pathname);
  for (const seg of normalized.split("/").filter(Boolean)) {
    if (BLOCKED_SEGMENTS.has(seg)) return true;
    if (seg.startsWith(".env") || seg.startsWith(".dev.vars")) return true;
  }
  return BLOCKED_SUFFIX.test(normalized);
}

// Canonical is derived from the request origin so this stays correct
// on every hostname the Worker fronts; the contact mailbox is still a
// placeholder to replace before launch (see SECURITY.md).
function securityTxt(url) {
  return `Contact: mailto:security@example.com
Expires: 2027-12-31T23:59:59.000Z
Preferred-Languages: en
Canonical: ${url.origin}/.well-known/security.txt
`;
}

function withSecurityHeaders(response, url, env) {
  const app = appForRequest(url, env);
  const headers = new Headers(response.headers);
  headers.delete("Server");
  headers.delete("X-Powered-By");
  headers.set("Content-Security-Policy", CSP_BY_APP[app]);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set(
    "Permissions-Policy",
    `camera=(), microphone=${MICROPHONE_BY_APP[app]}, geolocation=(), payment=(), usb=(), serial=(), midi=(), display-capture=(), interest-cohort=(), browsing-topics=()`, 
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  if (url.protocol === "https:") {
    headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }
  const path = url.pathname;
  // Immutable caching only for content-hashed Vite-style assets
  // (/assets/index-AbC123.js) — never for arbitrary /assets/ URLs,
  // whose 404s/errors must not become year-long cached responses.
  if (/\/assets\/[^/-]+-[A-Za-z0-9_]{6,}\.(?:js|css|woff2?|ttf|otf)$/i.test(path)) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (
    path === "/" ||
    path.endsWith(".html") ||
    path.endsWith("/sw.js") ||
    path.endsWith("manifest.webmanifest")
  ) {
    headers.set("Cache-Control", "no-cache");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function json(body, status, env, url) {
  return withSecurityHeaders(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
    url,
    env,
  );
}

/**
 * POST /__security/turnstile-verify  { "token": "<turnstile-response>" }
 * Fails closed: 501 when unconfigured, 400 without a token, 403 when
 * Cloudflare rejects the token, 502 when verification is unreachable.
 * Never returns success unless Cloudflare says success.
 */
async function verifyTurnstile(request, env, url) {
  if (!env.TURNSTILE_SECRET_KEY) {
    return json(
      { success: false, configured: false, error: "turnstile-not-configured" },
      501,
      env,
      url,
    );
  }
  let token;
  try {
    const body = await request.json();
    token = typeof body?.token === "string" ? body.token : "";
  } catch {
    token = "";
  }
  if (!token) return json({ success: false, error: "missing-token" }, 400, env, url);
  // Real Turnstile tokens are well under 2 KB; cap before any use so a
  // hostile client cannot make the Worker buffer an unbounded body.
  if (token.length > 4096) {
    return json({ success: false, error: "token-too-large" }, 400, env, url);
  }
  try {
    const form = new FormData();
    form.set("secret", env.TURNSTILE_SECRET_KEY);
    form.set("response", token);
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) form.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    // A token minted for a different hostname (e.g. replayed from
    // another site sharing the account) must not pass here. A
    // successful verification must prove it was issued for THIS
    // hostname: a missing hostname is a mismatch, not a pass (relying
    // on the issuer always sending the field was a confirmed seam:
    // success:true + no hostname previously returned 200).
    const ok = data?.success === true;
    if (ok && data?.hostname !== url.hostname) {
      return json({ success: false, error: "hostname-mismatch" }, 403, env, url);
    }
    return json({ success: ok, "error-codes": data?.["error-codes"] ?? [] }, ok ? 200 : 403, env, url);
  } catch {
    return json({ success: false, error: "verification-unreachable" }, 502, env, url);
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const { pathname } = url;
    // Endpoint twins are routed on the normalized path so encoded
    // variants (/__security%2fturnstile-verify) cannot dodge the
    // endpoint — and still get fully verified (token + secret).
    const normalizedPath = normalizePath(pathname);

    if (isBlockedPath(pathname)) {
      return withSecurityHeaders(
        new Response("Not Found", { status: 404 }),
        url,
        env,
      );
    }

    if (normalizedPath === "/.well-known/security.txt" || normalizedPath === "/security.txt") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ success: false, error: "method-not-allowed" }, 405, env, url);
      }
      const res = withSecurityHeaders(
        new Response(securityTxt(url), {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }),
        url,
        env,
      );
      res.headers.set("Cache-Control", "public, max-age=86400");
      return res;
    }

    if (normalizedPath === "/__security/turnstile-verify") {
      if (request.method !== "POST") {
        return json({ success: false, error: "method-not-allowed" }, 405, env, url);
      }
      return verifyTurnstile(request, env, url);
    }

    // Standalone mode (env.ASSETS bound in wrangler.toml) or zone-route
    // mode in front of the Pages origin.
    const upstream = env.ASSETS
      ? await env.ASSETS.fetch(request)
      : await fetch(request);
    return withSecurityHeaders(upstream, url, env);
  },
};
