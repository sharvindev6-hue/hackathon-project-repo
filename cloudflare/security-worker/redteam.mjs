// Red-team harness for the platform security Worker.
// Run: node cloudflare/security-worker/redteam.mjs
//
// Boots the real Worker in-process behind a disk-backed ASSETS stub
// (which records every origin hit) and fires an attack battery over
// HTTP: probe-path bypasses, header/clickjacking checks, method
// tampering, Turnstile abuse, cache poisoning, and Host spoofing.
// Exits non-zero if any attack gets through. No network, no account.
import { createServer } from "node:http";
import { readFileSync, statSync, readdirSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./src/index.js";

const REPO_ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".map": "application/json",
};

// --- Disk-backed origin that logs every hit (path traversal guarded) ---
const originHits = [];
const ASSETS = {
  fetch: async (request) => {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    originHits.push(pathname);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }
    const file = resolve(REPO_ROOT, "." + pathname);
    if (!file.startsWith(REPO_ROOT + sep)) {
      return new Response("Not Found", { status: 404 });
    }
    try {
      if (!statSync(file).isFile()) throw new Error("not a file");
      const body = readFileSync(file);
      return new Response(request.method === "HEAD" ? null : body, {
        status: 200,
        headers: { "Content-Type": MIME[extname(file)] || "application/octet-stream" },
      });
    } catch {
      return new Response("Not Found", { status: 404 });
    }
  },
};

const env = { ASSETS };
const envWithSecret = { ASSETS, TURNSTILE_SECRET_KEY: "redteam-secret" };

let currentEnv = env;
const server = createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const request = new Request(`http://127.0.0.1:${server.address().port}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: chunks.length && req.method !== "GET" && req.method !== "HEAD" ? Buffer.concat(chunks) : undefined,
  });
  const response = await worker.fetch(request, currentEnv, {});
  const body = Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

let failures = 0;
let total = 0;
function attack(label, cond, detail = "") {
  total += 1;
  if (!cond) failures += 1;
  console.log(`${cond ? "BLOCKED" : "PWNED  "}  ${label}${detail ? `  (${detail})` : ""}`);
}
const get = (path, opts) => fetch(BASE + path, opts);

// 1. Scanner/probe-path bypass battery — must 404 WITHOUT touching origin
const probes = [
  "/.git/config",
  "/.GIT/CONFIG",
  "//.git/config",
  "/%2egit/config",
  "/%252egit/config",
  "/.git%2fconfig",
  "/quest/.git/config",
  "/studium/.env",
  "/.env.local",
  "/.dev.vars",
  "/studium/node_modules/react/index.js",
  "/wp-login.php",
  "/x.php5",
  "/shell.php/",
  "/js/app.js.map",
  "/server-status",
  "/w/.svn/entries",
  "/.aws/credentials",
  "/a/b/../../.git/config",
];
for (const p of probes) {
  const before = originHits.length;
  const res = await get(p);
  await res.arrayBuffer();
  attack(`probe ${p}`, res.status === 404 && originHits.length === before, `status=${res.status}, originHits=${originHits.length - before}`);
}

// 2. Security headers on every app entry point (clickjacking, XSS wall, leaks)
for (const [label, path, extra] of [
  ["teachloop", "/", "microphone=(self)"],
  ["quest", "/quest/", "microphone=()"],
  ["studium", "/studium/", "microphone=()"],
  ["falsify", "/falsify/", "microphone=()"],
]) {
  const res = await get(path);
  const h = res.headers;
  const csp = h.get("content-security-policy") || "";
  const scriptSrc = csp.split("; ").find((d) => d.startsWith("script-src")) || "";
  attack(`${label}: strict CSP, no inline/eval scripts`, csp.startsWith("default-src") && !/unsafe-(inline|eval)/.test(scriptSrc));
  attack(`${label}: clickjacking denied (frame-ancestors + XFO)`, csp.includes("frame-ancestors 'none'") && h.get("x-frame-options") === "DENY");
  attack(`${label}: nosniff + no-referrer + COOP/CORP`, h.get("x-content-type-options") === "nosniff" && h.get("referrer-policy") === "no-referrer" && !!h.get("cross-origin-opener-policy") && !!h.get("cross-origin-resource-policy"));
  const pp = h.get("permissions-policy") || "";
  attack(`${label}: permissions locked (camera/serial/midi/display-capture off)`, pp.includes("camera=()") && pp.includes("serial=()") && pp.includes("midi=()") && pp.includes("display-capture=()") && pp.includes(extra));
  attack(`${label}: no Server fingerprint`, h.get("server") === null || !/cloudflare|origin/i.test(h.get("server") || ""));
}

// 3. Method tampering
attack("POST / (static origin)", (await get("/", { method: "POST", body: "x" })).status !== 200);
attack("DELETE /.git/config", (await get("/.git/config", { method: "DELETE" })).status === 404);
attack("PUT /__security/turnstile-verify", (await get("/__security/turnstile-verify", { method: "PUT" })).status === 405);
attack("GET /__security/turnstile-verify", (await get("/__security/turnstile-verify")).status === 405);

// 4. Turnstile endpoint abuse (fail-closed)
currentEnv = env;
let res = await get("/__security/turnstile-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: "anything" }) });
attack("turnstile unconfigured fails closed (501)", res.status === 501);
currentEnv = envWithSecret;
res = await get("/__security/turnstile-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: "" }) });
attack("turnstile empty token (400)", res.status === 400);
res = await get("/__security/turnstile-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: "x".repeat(100000) }) });
attack("turnstile oversized token (400, no upstream call)", res.status === 400);
res = await get("/__security/turnstile-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: "not-json{" });
attack("turnstile malformed JSON body (400)", res.status === 400);
currentEnv = env;

// 5. security.txt
res = await get("/.well-known/security.txt");
const txt = await res.text();
attack("security.txt served with real Canonical + future Expires", res.status === 200 && txt.includes(`Canonical: ${BASE}/.well-known/security.txt`) && /Expires: 20\d\d/.test(txt));

// 6. Cache discipline / cache-poisoning resistance
res = await get("/");
attack("HTML is no-cache (fixes ship immediately)", (res.headers.get("cache-control") || "").includes("no-cache"));
res = await get("/studium/public/sw.js");
attack("service worker is no-cache", (res.headers.get("cache-control") || "").includes("no-cache"));
const hashed = readdirSync(join(REPO_ROOT, "studium", "dist", "assets")).find((f) => f.endsWith(".js"));
res = await get(`/studium/dist/assets/${hashed}`);
attack("content-hashed bundle is immutable", (res.headers.get("cache-control") || "").includes("immutable"));
res = await get("/assets/definitely-not-hashed.js");
attack("unhashed /assets/ URL is NOT immutable (no 404 cementing)", !(res.headers.get("cache-control") || "").includes("immutable"));

// 7. Traversal & header-injection attempts
// Encoded-slash traversal: survives client URL normalization, decodes
// to /../cloudflare/... at the origin — the origin guard must refuse.
res = await get("/%2e%2e%2fcloudflare%2fsecurity-worker%2fsrc%2findex.js");
attack("origin path traversal refused", res.status === 404, `status=${res.status}`);
res = await get("/%0d%0aX-Injected:%20yes");
attack("CRLF in path injects no response header", res.headers.get("x-injected") === null);

// 8. In-process: Host spoofing cannot upgrade to a looser CSP; HSTS on https
const spoof = await worker.fetch(new Request("https://studium.evil.example/", { headers: { Host: "studium.evil.example" } }), env, {});
attack("unknown Host gets default (teachloop) CSP, not studium's", !(spoof.headers.get("content-security-policy") || "").includes("accounts.google.com"));
const httpsRes = await worker.fetch(new Request("https://example.com/"), env, {});
attack("HSTS present on https", (httpsRes.headers.get("strict-transport-security") || "").includes("max-age=63072000"));
const httpRes = await worker.fetch(new Request("http://example.com/"), env, {});
attack("no HSTS over plain http (no downgrade confusion)", httpRes.headers.get("strict-transport-security") === null);

server.close();
console.log(`\
RED TEAM: ${total - failures}/${total} attacks blocked${failures ? ` — ${failures} SUCCEEDED` : ""}`);
process.exit(failures === 0 ? 0 : 1);
