// Studium service worker — app-shell caching for reliable offline use.
// Bump CACHE_VERSION whenever this file changes so old caches are dropped
// on activate (see OFFLINE.md).
const CACHE_VERSION = "v2";
const CACHE_NAME = `studium-${CACHE_VERSION}`;
const INDEX_URL = new URL("./index.html", self.location.href).href;

const STATIC_DESTINATIONS = new Set(["script", "style", "image", "font", "manifest"]);
const STATIC_EXTENSIONS = [".js", ".css", ".svg", ".webmanifest"];

function isStaticAsset(request) {
  if (STATIC_DESTINATIONS.has(request.destination)) return true;
  const pathname = new URL(request.url).pathname.toLowerCase();
  return STATIC_EXTENSIONS.some((ext) => pathname.endsWith(ext));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(["./", "./index.html"]);
      } catch {
        // Cache failures must never break installation or the page.
      }
      try {
        await self.skipWaiting();
      } catch {
        // Ignore — the worker will activate when old clients close.
      }
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith("studium-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        );
      } catch {
        // Ignore cache-cleanup failures.
      }
      try {
        await self.clients.claim();
      } catch {
        // Ignore — clients will be controlled on their next navigation.
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Same-origin GET requests only; everything else goes straight to network.
  if (request.method !== "GET") return;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first, falling back to the cached app shell.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            try {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(request, response.clone());
            } catch {
              // Ignore cache-write failures.
            }
          }
          return response;
        } catch {
          try {
            const cachedIndex = await caches.match(INDEX_URL);
            if (cachedIndex) return cachedIndex;
            const cachedRequest = await caches.match(request);
            if (cachedRequest) return cachedRequest;
          } catch {
            // Ignore cache-read failures and surface the network error below.
          }
          throw new Error("Offline and no cached app shell available");
        }
      })(),
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  if (isStaticAsset(request)) {
    event.respondWith(
      (async () => {
        let cached;
        try {
          cached = await caches.match(request);
        } catch {
          cached = undefined;
        }

        const update = (async () => {
          try {
            const response = await fetch(request);
            if (response.ok) {
              try {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(request, response.clone());
              } catch {
                // Ignore cache-write failures.
              }
            }
            return response;
          } catch {
            return cached;
          }
        })();

        if (cached) {
          // Keep the background refresh alive after responding stale.
          event.waitUntil(update.catch(() => {}));
          return cached;
        }
        return update;
      })(),
    );
  }
});
