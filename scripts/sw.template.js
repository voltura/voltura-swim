const base = __BASE__;
const prefix = `voltura-swim:${base}:`;
const cacheName = prefix + "__REVISION__";
const assets = __ASSETS__;
const optionalIcons = new Set(__APP_ICONS__);
const catalog = base + "data/catalog.v1.json";
const localizedSource = base + "data/source-text/";
const localizedSourceCache = "voltura-swim-source-text:" + base;
const shellAssets = assets.filter(asset => asset.includes("/assets/index-"));
const matchesShell = html => shellAssets.every(asset => html.includes(asset));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(asset => new Request(asset, { cache: "reload" })));
    const root = await cache.match(base, { ignoreVary: true });
    if (!root || !matchesShell(await root.text())) throw new Error("App shell and update files do not match");
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== cacheName &&
      (name.startsWith(prefix) || base === "/" && /^voltura-swim-[\da-f]{12}$/u.test(name))).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  const data = url.pathname === catalog || url.pathname.startsWith(localizedSource);
  if (event.request.mode === "navigate" || data) {
    const preserve = async () => {
      const cache = await caches.open(url.pathname.startsWith(localizedSource) ? localizedSourceCache : cacheName);
      try {
        const response = await fetch(event.request, { signal: AbortSignal.timeout(8500) });
        if (!response.ok) return await cache.match(event.request, { ignoreVary: true }) ?? response;
        if (data) {
          await cache.put(event.request, response.clone());
        } else if (response.headers.get("content-type")?.includes("text/html")) {
          const html = await response.clone().text();
          if (matchesShell(html)) {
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
  } else if (assets.includes(url.pathname) || optionalIcons.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(url.pathname, { ignoreVary: true });
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok && optionalIcons.has(url.pathname)) await cache.put(url.pathname, response.clone());
      return response;
    })());
  }
});
