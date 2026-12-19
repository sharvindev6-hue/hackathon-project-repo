import { describe, expect, it } from "vitest";
import { isSafeApiBaseUrl } from "./urlSecurity";

describe("isSafeApiBaseUrl", () => {
  it("allows HTTPS provider URLs", () => {
    expect(isSafeApiBaseUrl("https://api.openai.com/v1")).toBe(true);
    expect(isSafeApiBaseUrl("  https://api.example.com/v1/  ")).toBe(true);
  });

  it("allows loopback HTTP for local dev proxies only", () => {
    expect(isSafeApiBaseUrl("http://localhost:1234/v1")).toBe(true);
    expect(isSafeApiBaseUrl("http://127.0.0.1:11434/v1")).toBe(true);
    expect(isSafeApiBaseUrl("http://[::1]:8080/v1")).toBe(true);
  });

  it("rejects plaintext HTTP to remote hosts (API key would leak)", () => {
    expect(isSafeApiBaseUrl("http://api.openai.com/v1")).toBe(false);
    expect(isSafeApiBaseUrl("http://localhost.evil.com/v1")).toBe(false);
  });

  it("rejects URLs with embedded credentials and non-HTTP schemes", () => {
    expect(isSafeApiBaseUrl("https://user:pass@api.example.com/v1")).toBe(false);
    expect(isSafeApiBaseUrl("ftp://api.example.com/v1")).toBe(false);
    expect(isSafeApiBaseUrl("javascript:alert(1)")).toBe(false);
  });

  // Red-team battery: parser-confusion tricks that must never smuggle
  // the API key to a plaintext or credentialed endpoint.
  it("rejects userinfo/@ confusion in loopback clothing", () => {
    expect(isSafeApiBaseUrl("https://api.openai.com@evil.example/v1")).toBe(false);
    expect(isSafeApiBaseUrl("http://localhost@evil.example/v1")).toBe(false);
    expect(isSafeApiBaseUrl("http://localhost%09@evil.example/v1")).toBe(false);
    expect(isSafeApiBaseUrl("http://127.0.0.1%09@evil.example/v1")).toBe(false);
    expect(isSafeApiBaseUrl("https://localhost:1234@evil.example/v1")).toBe(false);
  });

  it("rejects loopback lookalikes that do not canonicalize to loopback", () => {
    expect(isSafeApiBaseUrl("http://localhost./v1")).toBe(false);
    expect(isSafeApiBaseUrl("http://[::ffff:127.0.0.1]/v1")).toBe(false);
    // WHATWG URL canonicalizes these IPv4 spellings to 127.0.0.1 before
    // the check (and fetch uses the same parser), so they genuinely
    // reach loopback only — allowing them is safe, not a bypass.
    expect(isSafeApiBaseUrl("http://127.1/v1")).toBe(true);
    expect(isSafeApiBaseUrl("http://0x7f.0.0.1/v1")).toBe(true);
    expect(isSafeApiBaseUrl("http://2130706433/v1")).toBe(true);
  });

  it("rejects non-HTTP schemes smuggled past the parser", () => {
    expect(isSafeApiBaseUrl("data:text/plain,hi")).toBe(false);
    expect(isSafeApiBaseUrl("blob:https://example.com/uuid")).toBe(false);
    expect(isSafeApiBaseUrl("//evil.example/v1")).toBe(false);
    expect(isSafeApiBaseUrl("http:evil.example/v1")).toBe(false);
  });

  it("rejects empty and unparsable values", () => {
    expect(isSafeApiBaseUrl("")).toBe(false);
    expect(isSafeApiBaseUrl("not a url")).toBe(false);
    expect(isSafeApiBaseUrl("api.openai.com/v1")).toBe(false);
  });
});
