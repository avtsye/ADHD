const CACHE_NAME = "keshev-shell-v7";
const APP_FILES = ["index.html", "styles.css", "app.js", "adult.js", "vault.js", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const urls = APP_FILES.map(file => new URL(file, self.registration.scope).toString());
    await cache.addAll(urls);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, {ignoreSearch:true});
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && new URL(request.url).origin === self.location.origin) cache.put(request, response.clone());
      return response;
    } catch (_) {
      if (request.mode === "navigate") return cache.match(new URL("index.html", self.registration.scope).toString());
      return new Response("", {status: 503, statusText: "Offline"});
    }
  })());
});