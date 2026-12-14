// Smoke tests for the security Worker. Run: node test.mjs
// Uses a mock ASSETS binding so no network or Cloudflare account is needed.
import worker, { CSP_BY_APP, appForRequest, isBlockedPath } from "./src/index.js";

let failures = 0;
function check(label, cond) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) failures += 1;
}

const mockAssets = {
  fetch: async () =>
    new Response("<!doctype html><title>ok</title>", {
      status: 200,
      headers: { "Content-Type": "text/html", Server: "origin" },
    }),
};
const env = { ASSETS: mockAssets };

const get = (url, e = env) =>
  worker.fetch(new Request(url), e, {});
const headersOf = async (url, e = env) => (await get(url, e)).headers;

// Per-app CSP selection (path prefixes)
check("root -> teachloop", appForRequest(new URL("https://x.test/")) === "teachloop");
check("/studium/* -> studium", appForRequest(new URL("https://x.test/studium/")) === "studium");
check("/falsify/* -> falsify", appForRequest(new URL("https://x.test/falsify/")) === "falsify");
check("/quest/* -> quest", appForRequest(new URL("https://x.test/quest/index.html")) === "quest");
check(
  "HOST_APP_MAP wins over path",
  appForRequest(new URL("https://studium.example.com/"), {
    HOST_APP_MAP: '{"studium.example.com":"studium"}',
  }) === "studium",
);

// Script-src must never allow inline scripts or eval, for any app.
for (const [app, csp] of Object.entries(CSP_BY_APP)) {
  const scriptSrc = csp.split("; ").find((d) => d.startsWith("script-src"));
  check(`${app}: script-src has no unsafe-inline/eval`, !/unsafe-(inline|eval)/.test(scriptSrc));
  check(`${app}: frame-ancestors 'none'`, csp.includes("frame-ancestors 'none'"));
  check(`${app}: object-src 'none' + base-uri 'none'`, csp.includes("object-src 'none'") && csp.includes("base-uri 'none'"));
}
check("studium CSP allows GIS + Turnstile only extras", CSP_BY_APP.studium.includes("https://accounts.google.com"));
check("studium connect-src is https: (never http:)", /connect-src 'self' https:;/.test(CSP_BY_APP.studium));
check("falsify connect-src is 'self' only", CSP_BY_APP.falsify.includes("connect-src 'self';"));

// Blocked probe paths
for (const p of ["/.git/config", "/.env", "/.env.local", "/node_modules/react/index.js", "/wp-login.php", "/x.php", "/js/app.js.map"]) {
  check(`blocked: ${p}`, isBlockedPath(p));
}
check("allowed: /js/app.js", !isBlockedPath("/js/app.js"));
check("allowed: /studium/assets/index-abc.js", !isBlockedPath("/studium/assets/index-abc.js"));

// Red-team regression battery: encoding/case/slash tricks and probes
// nested under app prefixes must not slip past the edge (see redteam.mjs).
for (const p of [
  "/.GIT/config",
  "//.git/config",
  "/%2egit/config",
  "/%252egit/config",
  "/.git%2fconfig",
  "/quest/.git/config",
  "/studium/.env",
  "/studium/node_modules/x.js",
  "/.dev.vars",
  "/x.php5",
  "/x.PHTML",
  "/%2e%2e/.git/config",
  "/w/.svn/entries",
  // Round 2: matrix params, trailing dots, NUL, NFKC fold, overlong
  // encodings, backup artifacts and deploy-config files.
  "/.git;/config",
  "/.git./config",
  "/.git%00/config",
  "/x/%c0%ae%c0%ae/.git/config",
  "/%c0%2egit/config",
  "/x.bak",
  "/x.js~",
  "/wrangler.toml",
  "/studium/package.json",
  "/.npmrc",
  "/wp-json/wp/v2/posts",
]) {
  check(`blocked (normalized): ${p}`, isBlockedPath(p));
}
check("app detection survives matrix param", appForRequest(new URL("https://x.test/studium;/")) === "studium");
check("app detection survives trailing dot", appForRequest(new URL("https://x.test/studium./")) === "studium");
check("allowed: /.well-known/security.txt", !isBlockedPath("/.well-known/security.txt"));
check("app detection is case/encoding-insensitive", appForRequest(new URL("https://x.test/%73TUDIUM/")) === "studium");

// End-to-end headers through the fetch handler
const rootHeaders = await headersOf("https://example.com/");
check("HSTS on https", (rootHeaders.get("strict-transport-security") || "").includes("max-age=63072000"));
check("nosniff set", rootHeaders.get("x-content-type-options") === "nosniff");
check("Server header stripped", rootHeaders.get("server") === null);
check("teachloop microphone=(self)", (rootHeaders.get("permissions-policy") || "").includes("microphone=(self)"));
check("root HTML is no-cache", rootHeaders.get("cache-control") === "no-cache");

const studiumHeaders = await headersOf("https://example.com/studium/");
check("studium path gets GIS CSP", (studiumHeaders.get("content-security-policy") || "").includes("accounts.google.com"));
check("studium microphone=()", (studiumHeaders.get("permissions-policy") || "").includes("microphone=()"));

const gitRes = await get("https://example.com/.git/config");
check(".git/config -> 404 at the edge", gitRes.status === 404);
check("blocked response still carries CSP", (gitRes.headers.get("content-security-policy") || "").startsWith("default-src"));

// Caching rules
const assetHeaders = await headersOf("https://example.com/studium/assets/index-AbC123.js");
check("hashed assets immutable", (assetHeaders.get("cache-control") || "").includes("immutable"));
const swHeaders = await headersOf("https://example.com/studium/sw.js");
check("service worker no-cache", swHeaders.get("cache-control") === "no-cache");

// security.txt
const txtRes = await get("https://example.com/.well-known/security.txt");
const txt = await txtRes.text();
check("security.txt served", txtRes.status === 200 && txt.includes("Expires:") && txt.includes("Contact:"));
check("security.txt is text/plain", (txtRes.headers.get("content-type") || "").includes("text/plain"));

// Turnstile endpoint fails closed when unconfigured
const tsRes = await worker.fetch(
  new Request("https://example.com/__security/turnstile-verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "anything" }),
  }),
  env,
  {},
);
const tsBody = await tsRes.json();
check("turnstile unconfigured -> 501 fail-closed", tsRes.status === 501 && tsBody.success === false && tsBody.configured === false);

const tsGet = await worker.fetch(
  new Request("https://example.com/__security/turnstile-verify"),
  env,
  {},
);
check("turnstile GET -> 405", tsGet.status === 405);

// Turnstile with a secret but no token -> 400 (no network call made)
const tsNoToken = await worker.fetch(
  new Request("https://example.com/__security/turnstile-verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  }),
  { ...env, TURNSTILE_SECRET_KEY: "test-secret" },
  {},
);
check("turnstile missing token -> 400", tsNoToken.status === 400);

// Oversized token -> 400 before any verification call
const tsHuge = await worker.fetch(
  new Request("https://example.com/__security/turnstile-verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "x".repeat(5000) }),
  }),
  { ...env, TURNSTILE_SECRET_KEY: "test-secret" },
  {},
);
check("turnstile oversized token -> 400", tsHuge.status === 400);

// Token minted for another hostname -> 403 (stub siteverify; restored after)
const realFetch = globalThis.fetch;
globalThis.fetch = async () =>
  new Response(JSON.stringify({ success: true, hostname: "other.example" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
try {
  const tsReplay = await worker.fetch(
    new Request("https://example.com/__security/turnstile-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-looking" }),
    }),
    { ...env, TURNSTILE_SECRET_KEY: "test-secret" },
    {},
  );
  check("turnstile foreign-hostname token -> 403", tsReplay.status === 403);
} finally {
  globalThis.fetch = realFetch;
}

// Success WITHOUT a hostname is a mismatch, not a pass (round-2 seam).
globalThis.fetch = async () =>
  new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
try {
  const tsNoHost = await worker.fetch(
    new Request("https://example.com/__security/turnstile-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-looking" }),
    }),
    { ...env, TURNSTILE_SECRET_KEY: "test-secret" },
    {},
  );
  check("turnstile success+missing hostname -> 403", tsNoHost.status === 403);
} finally {
  globalThis.fetch = realFetch;
}

// _headers files (Pages-only deploys) must mirror the Worker CSPs exactly.
import { readFileSync } from "node:fs";
function headersCsp(file) {
  return [...readFileSync(new URL(file, import.meta.url), "utf8").matchAll(/Content-Security-Policy:\s*(.+)/g)].map((m) => m[1].trim());
}
try {
  check("studium/public/_headers CSP == worker studium", headersCsp("../../studium/public/_headers")[0] === CSP_BY_APP.studium);
  check("falsify/public/_headers CSP == worker falsify", headersCsp("../../falsify/public/_headers")[0] === CSP_BY_APP.falsify);
  check("quest/_headers CSP == worker quest", headersCsp("../../quest/_headers")[0] === CSP_BY_APP.quest);
  const rootCsps = headersCsp("../../_headers");
  check("root _headers[0] == worker teachloop", rootCsps[0] === CSP_BY_APP.teachloop);
  check("root _headers[1] (/quest/*) == worker quest", rootCsps[1] === CSP_BY_APP.quest);
} catch (e) {
  check(`_headers parity readable (${e.message})`, false);
}

console.log(failures === 0 ? "\nALL PASS" : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
