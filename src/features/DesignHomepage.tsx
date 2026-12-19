import { useEffect, useRef } from "react";

/**
 * DesignHomepage — the user-supplied "Studium Home Page" design export
 * (public/homepage-design.html), shown full-screen in place of the
 * React Homepage while a visitor has not entered the app.
 *
 * The design file is a self-unpacking bundle (its own inline scripts
 * render the page). It runs same-origin inside the iframe; a tiny
 * bridge script in that file posts "studium:enter" when a Start/CTA
 * control is clicked, and we swap to the real app — exactly like the
 * old Homepage's onEnter. The previous React Homepage.tsx is kept
 * untouched in the repo for instant rollback.
 */
export function DesignHomepage({ onEnter }: { onEnter: () => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source === frameRef.current?.contentWindow && e.data === "studium:enter") onEnter();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onEnter]);

  return (
    <iframe
      ref={frameRef}
      src={`${import.meta.env.BASE_URL}homepage-design.html`}
      title="Studium home page"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#FBFAF7" }}
    />
  );
}
