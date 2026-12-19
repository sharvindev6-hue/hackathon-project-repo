import { describe, expect, it } from "vitest";
import { decodeGoogleCredential, demoUser } from "./auth";

const jwt = (payload: Record<string, unknown>): string => {
  const enc = (s: string) =>
    btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${enc(JSON.stringify({ alg: "none" }))}.${enc(JSON.stringify(payload))}.sig`;
};

const NOW = Date.parse("2026-01-01T00:00:00.000Z");

const ISS = "https://accounts.google.com";

describe("decodeGoogleCredential", () => {
  it("reads sub/email/name/picture from a valid ID token", () => {
    const user = decodeGoogleCredential(jwt({
      iss: ISS,
      sub: "12345", email: "sam@example.com", name: "Sam A",
      picture: "https://lh3.example/sam.jpg", exp: Math.floor(NOW / 1000) + 3600,
    }), NOW);
    expect(user).toMatchObject({
      id: "google-12345", email: "sam@example.com", name: "Sam A",
      avatarUrl: "https://lh3.example/sam.jpg", provider: "google",
    });
  });

  it("falls back to the email local-part when Google sends no name", () => {
    const user = decodeGoogleCredential(jwt({
      iss: ISS, sub: "9", email: "lee@example.com", exp: Math.floor(NOW / 1000) + 60,
    }), NOW);
    expect(user?.name).toBe("lee");
    expect(user?.avatarUrl).toBeUndefined();
  });

  it("rejects expired, malformed, and email-less tokens", () => {
    expect(decodeGoogleCredential("not-a-jwt", NOW)).toBeNull();
    expect(decodeGoogleCredential("a.!!!.c", NOW)).toBeNull();
    expect(decodeGoogleCredential(jwt({
      iss: ISS, sub: "1", email: "old@example.com", exp: Math.floor(NOW / 1000) - 10,
    }), NOW)).toBeNull();
    expect(decodeGoogleCredential(jwt({
      iss: ISS, sub: "1", exp: Math.floor(NOW / 1000) + 3600,
    }), NOW)).toBeNull();
  });

  // Red-team: a hand-forged alg:none token must not bootstrap a session.
  it("rejects forged tokens (wrong/missing issuer, wrong audience, unverified email)", () => {
    // No iss at all (the pre-hardening forgery)
    expect(decodeGoogleCredential(jwt({
      sub: "1", email: "victim@example.com", exp: Math.floor(NOW / 1000) + 3600,
    }), NOW)).toBeNull();
    // Issuer spoof
    expect(decodeGoogleCredential(jwt({
      iss: "https://accounts.google.evil.example", sub: "1", email: "victim@example.com",
      exp: Math.floor(NOW / 1000) + 3600,
    }), NOW)).toBeNull();
    // Audience minted for a different client
    expect(decodeGoogleCredential(jwt({
      iss: ISS, aud: "someone-elses-client-id", sub: "1", email: "victim@example.com",
      exp: Math.floor(NOW / 1000) + 3600,
    }), NOW, "our-client-id")).toBeNull();
    // Correct claims incl. audience pass when an expected audience is set
    expect(decodeGoogleCredential(jwt({
      iss: ISS, aud: "our-client-id", sub: "1", email: "sam@example.com",
      exp: Math.floor(NOW / 1000) + 3600,
    }), NOW, "our-client-id")?.email).toBe("sam@example.com");
    // Explicitly unverified email
    expect(decodeGoogleCredential(jwt({
      iss: ISS, sub: "1", email: "victim@example.com", email_verified: false,
      exp: Math.floor(NOW / 1000) + 3600,
    }), NOW)).toBeNull();
    // ... including non-boolean encodings of it (round-2 red team:
    // the old ===false check let "false"/0 straight through)
    for (const ev of ["false", 0, null]) {
      expect(decodeGoogleCredential(jwt({
        iss: ISS, sub: "1", email: "victim@example.com", email_verified: ev,
        exp: Math.floor(NOW / 1000) + 3600,
      }), NOW)).toBeNull();
    }
  });
});

describe("demoUser", () => {
  it("makes a stable, clearly-labelled local identity from a display name", () => {
    expect(demoUser("Sam A.")).toMatchObject({
      id: "demo-sam-a", email: "sam-a@demo.studium.local", provider: "demo",
    });
    expect(demoUser("  ")).toMatchObject({ id: "demo-student", provider: "demo" });
    expect(demoUser("Sam A.").id).toBe(demoUser("Sam A").id);
  });
});
