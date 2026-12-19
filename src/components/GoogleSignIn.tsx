import { useEffect, useRef, useState } from "react";
import { googleConfigured, renderGoogleButton } from "../lib/auth";
import type { AuthUser } from "../types";

/**
 * Official Google sign-in button (GIS), or an honest fallback explaining
 * that Google keys aren't configured in this build (see docs/AUTH.md) — guest and
 * demo accounts remain available either way.
 */
export function GoogleSignIn({
  onUser,
  onError,
}: {
  onUser: (u: AuthUser) => void;
  onError?: (m: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!googleConfigured || !ref.current) return;
    let alive = true;
    void renderGoogleButton(
      ref.current,
      (u) => { if (alive) onUser(u); },
      (m) => { if (alive) { setFailed(true); onError?.(m); } },
    ).then((ok) => { if (alive && !ok) setFailed(true); });
    return () => { alive = false; };
    // onUser identity changes per render in parents; mount once is enough
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!googleConfigured) {
    return (
      <div className="google-fallback" role="note">
        <strong>Google sign-in isn't configured in this build yet.</strong>
        <span>
          Add a free Google OAuth client id as <code>VITE_GOOGLE_CLIENT_ID</code> (5 minutes — see{" "}
          <code>docs/AUTH.md</code>), then rebuild. Until then, continue as guest or try a demo
          account below — each gets its own private workspace on this device.
        </span>
      </div>
    );
  }

  return (
    <div>
      <div ref={ref} aria-label="Sign in with Google" />
      {failed && (
        <p className="small" role="alert" style={{ marginTop: 8 }}>
          Google sign-in couldn't load (network or authorized-origin issue). Guest and demo
          options below still work — your studying is never blocked.
        </p>
      )}
    </div>
  );
}
