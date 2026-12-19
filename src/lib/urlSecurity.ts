/**
 * Guard for the user-configured BYOK ("bring your own key") API base URL.
 *
 * The tutor sends the student's API key in the Authorization header to
 * whatever base URL is configured in Settings. Without this check a typo
 * (or a pasted link) could send that key over plaintext HTTP, or a URL
 * with embedded credentials could leak them in logs/proxies.
 *
 * Rules: HTTPS only, except loopback HTTP for local dev proxies
 * (localhost / 127.0.0.1 / [::1]). No username/password in the URL.
 * This mirrors the Content-Security-Policy `connect-src` policy in `public/_headers`:
 * `http:` endpoints are blocked at the browser level too.
 */

export const apiBaseUrlError =
  "For your safety, the AI provider URL must use HTTPS (HTTP is only allowed for localhost). Your API key is sent to this address, so it must never travel unencrypted.";

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function isSafeApiBaseUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.username || url.password) return false;
  if (url.protocol === "https:") return true;
  if (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname.toLowerCase())) return true;
  return false;
}
