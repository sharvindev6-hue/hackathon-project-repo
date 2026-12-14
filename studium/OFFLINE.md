# Studium offline / PWA

Studium is installable and works offline after its first visit. No app
features were changed to add this — it is a web app manifest
(`public/manifest.webmanifest`), an icon (`public/icons/icon.svg`), and a
service worker (`public/sw.js`, registered from `src/main.tsx` in
production builds only).

## What works offline

The whole app shell and all of Studium's data: lessons, quizzes, and spaced
repetition are stored locally in the app (Studium is fully local — there is
no account or server database for study content). Once the app has loaded
once, you can go offline, reload, and keep studying.

## Service worker strategy (plain words)

- **Cache name:** `studium-v1` (`studium-<version>`).
- **Install:** cache the app shell (`./` and `./index.html`), then skip
  waiting so the new worker activates promptly.
- **Activate:** delete every older `studium-*` cache, then take control of
  open pages.
- **Page loads (navigations):** network-first. If the network answers, use
  it (and refresh the cache); if you're offline, fall back to the cached
  `index.html` so the app still opens.
- **Static assets** (scripts, styles, images, fonts, the manifest):
  stale-while-revalidate — show the cached copy immediately for a fast
  load, then update the cache in the background for next time.
- Only same-origin `GET` requests are intercepted, and every cache
  operation is guarded so a cache failure can never break the page.

## How to verify

1. Build: `npm run build` — `dist/` should contain `sw.js` and
   `manifest.webmanifest`.
2. Serve the production build (e.g. `npm run preview` or any static server
   pointed at `dist/`). The service worker only registers in production
   builds, so this won't show up under `npm run dev`.
3. Open the served app in DevTools → **Application → Service Workers** and
   confirm `sw.js` is registered and activated (the **Manifest** pane
   should also parse without errors).
4. In DevTools, tick **Offline** (Application → Service Workers, or the
   Network tab throttling panel), then reload the page. Studium should
   load and work.

## Cache versioning

When you change `public/sw.js`, bump `CACHE_VERSION` at the top of that
file (e.g. `v1` → `v2`). The cache name is derived from it
(`studium-<version>`), so the next activation deletes the old cache and
installs a fresh one. Serving a changed `sw.js` without bumping the
version can leave stale assets cached.

## Known limits

- **First visit needs network once** — the browser must download the app
  shell and register the service worker before offline works.
- **BYOK AI features need network** — optional AI help uses the student's
  own API key against a remote provider; there is no offline model. All
  core study features work without it.
