const prefix = "voltura-swim-";
const cacheName = prefix + "__REVISION__";
const assets = __ASSETS__;
const base = __BASE__;
const catalog = base + "data/catalog.v1.json";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  if (event.request.mode === "navigate" || url.pathname === catalog) {
    const preserve = async () => {
      const cache = await caches.open(cacheName);
      try {
        const response = await fetch(event.request, { signal: AbortSignal.timeout(8500) });
        if (!response.ok) return await cache.match(event.request, { ignoreVary: true }) ?? response;
        if (url.pathname === catalog) {
          await cache.put(event.request, response.clone());
        } else if (response.headers.get("content-type")?.includes("text/html")) {
          const html = await response.clone().text();
          if (assets.filter(asset => asset.includes("/assets/index-")).every(asset => html.includes(asset))) {
            await cache.put(event.request, response.clone());
          }
        }
        return response;
      } catch {
        return await cache.match(event.request, { ignoreVary: true }) ??
          (event.request.mode === "navigate" ? await cache.match(base, { ignoreVary: true }) : undefined) ??
          new Response("", { status: 503 });
      }
    };
    event.respondWith(preserve());
  } else if (assets.includes(url.pathname)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(url.pathname, { ignoreVary: true }))
      .then(cached => cached ?? fetch(event.request)));
  }
});
