// Minimal offline support: cache build assets, show an offline message for pages.
const CACHE = "aivault-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  // Files under /_next/static never change, so the cache is safe.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      }),
    );
  } else if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => new Response("<h1>You are offline</h1><p>Reconnect and reload.</p>", { headers: { "Content-Type": "text/html" } })));
  }
});
