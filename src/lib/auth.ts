import type { AuthUser } from "../types";

/**
 * Google sign-in via Google Identity Services (GIS) — the official
 * "Sign in with Google" button/prompt, no backend and no npm dependency.
 *
 * Configure with VITE_GOOGLE_CLIENT_ID (see docs/AUTH.md). Without it the app
 * falls back to guest + clearly-labelled local demo accounts, so every
 * per-user flow is still demonstrable.
 *
 * Security note (honest limits): the GIS ID token is decoded in the browser
 * to bootstrap the local session; there is no server to verify it against.
 * Study data never leaves the device in this mode, so the risk is limited to
 * "someone on this shared browser can open another local workspace". For a
 * production multi-device service, verify the Google ID token on a server
 * (Firebase Auth or your own backend + a database such as MongoDB Atlas) —
 * see docs/AUTH.md. The AuthUser shape is identical either way.
 */

export const GOOGLE_CLIENT_ID: string =
  (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? "";

export const googleConfigured = GOOGLE_CLIENT_ID.trim().length > 0;

const SESSION_KEY = "studium.auth.v1";

interface GoogleId {
  initialize: (cfg: {
    client_id: string;
    callback: (res: { credential: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
  prompt: (listener?: (n: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
  disableAutoSelect?: () => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

function decodeBase64Url(part: string): string {
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  // JWT payloads are UTF-8 JSON; atob gives Latin-1 bytes.
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Decode a Google ID-token credential into an AuthUser. Returns null for
 * malformed or expired tokens, and for tokens whose claims do not look
 * like ours: wrong issuer, wrong audience (when a client ID is
 * configured), or an explicitly unverified email — a credential with
 * alg:none and a stranger's claims must not bootstrap a session.
 * This is claim hygiene only, NOT signature verification: with no
 * server there is nobody to verify against (see header note), so
 * anyone with this browser profile can still mint a local session.
 */
export function decodeGoogleCredential(
  credential: string,
  nowMs: number = Date.now(),
  expectedAud: string = GOOGLE_CLIENT_ID,
): AuthUser | null {
  const parts = credential.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(decodeBase64Url(parts[1]!)) as Record<string, unknown>;
    const iss = typeof payload.iss === "string" ? payload.iss : "";
    if (iss !== "https://accounts.google.com" && iss !== "accounts.google.com") return null;
    if (expectedAud) {
      const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
      if (!auds.includes(expectedAud)) return null;
    }
    // Present-but-not-true (false, "false", 0, null) rejects: Google
    // sends a real boolean, and loose truthiness let string/number
    // encodings of "unverified" slip the old ===false check.
    if ("email_verified" in payload && payload.email_verified !== true) return null;
    const sub = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const exp = typeof payload.exp === "number" ? payload.exp : 0;
    if (!sub || !email || exp * 1000 <= nowMs) return null;
    const name =
      (typeof payload.name === "string" && payload.name.trim()) ||
      email.split("@")[0] ||
      "Student";
    return {
      id: `google-${sub}`,
      email,
      name,
      avatarUrl: typeof payload.picture === "string" ? payload.picture : undefined,
      provider: "google",
    };
  } catch {
    return null;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.google?.accounts?.id) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load Google sign-in. Check your connection."));
    document.head.appendChild(script);
  });
  return scriptPromise;
}

let initializedFor: string | null = null;

async function ensureInitialized(onUser: (u: AuthUser) => void, onError: (m: string) => void): Promise<GoogleId | null> {
  if (!googleConfigured) {
    onError("Google sign-in is not configured in this build (missing VITE_GOOGLE_CLIENT_ID). See docs/AUTH.md.");
    return null;
  }
  try {
    await loadGoogleScript();
    const id = window.google?.accounts?.id;
    if (!id) throw new Error("Google sign-in didn't load.");
    if (initializedFor !== GOOGLE_CLIENT_ID) {
      id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: (res) => {
          const user = decodeGoogleCredential(res.credential);
          if (user) onUser(user);
          else onError("Google returned a sign-in we couldn't read. Please try again.");
        },
      });
      initializedFor = GOOGLE_CLIENT_ID;
    }
    return id;
  } catch (e) {
    onError(e instanceof Error ? e.message : "Google sign-in failed.");
    return null;
  }
}

/** Open the Google account chooser prompt (used by custom buttons). */
export async function promptGoogleSignIn(
  onUser: (u: AuthUser) => void,
  onError: (m: string) => void,
): Promise<void> {
  const id = await ensureInitialized(onUser, onError);
  id?.prompt((n) => {
    if (n.isNotDisplayed()) onError("Google sign-in prompt was blocked by the browser. Use the Google button instead.");
  });
}

/** Render Google's official button into `el`. Returns false when unconfigured/unavailable. */
export async function renderGoogleButton(
  el: HTMLElement,
  onUser: (u: AuthUser) => void,
  onError: (m: string) => void,
): Promise<boolean> {
  const id = await ensureInitialized(onUser, onError);
  if (!id) return false;
  el.replaceChildren();
  id.renderButton(el, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "signin_with",
    shape: "rectangular",
    width: 320,
  });
  return true;
}

/* ---------------- local session (profile + expiry, never the raw token) ---------------- */

export function saveSession(user: AuthUser, expiresAtMs: number = Date.now() + 30 * 24 * 60 * 60 * 1000): void { // 30 days, sliding (see loadSession)
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, expiresAt: expiresAtMs }));
  } catch { /* storage unavailable — session just won't survive reload */ }
}

export function loadSession(nowMs: number = Date.now()): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { user?: Partial<AuthUser>; expiresAt?: number };
    const u = parsed.user;
    if (
      !u || typeof u.id !== "string" || typeof u.email !== "string" ||
      typeof u.name !== "string" || (u.provider !== "google" && u.provider !== "demo") ||
      typeof parsed.expiresAt !== "number" || parsed.expiresAt <= nowMs
    ) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    // Sliding expiry: being opened pushes the 30-day window out, so a
    // returning student never silently lands in an empty guest workspace.
    saveSession(
      { id: u.id, email: u.email, name: u.name, avatarUrl: typeof u.avatarUrl === "string" ? u.avatarUrl : undefined, provider: u.provider },
      nowMs + 30 * 24 * 60 * 60 * 1000,
    );
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: typeof u.avatarUrl === "string" ? u.avatarUrl : undefined,
      provider: u.provider,
    };
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    window.google?.accounts?.id.disableAutoSelect?.();
  } catch { /* ignore */ }
}

/** Clearly-labelled local-only account for trying per-user workspaces without Google keys. */
export function demoUser(name: string): AuthUser {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
  const display = name.trim() || "Demo student";
  return {
    id: `demo-${slug}`,
    email: `${slug}@demo.studium.local`,
    name: display,
    provider: "demo",
  };
}
