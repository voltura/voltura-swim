const base = __BASE__;
const prefix = `voltura-swim:${base}:`;
const cacheName = prefix + "__REVISION__";
const assets = __ASSETS__;
const optionalAssets = new Set(__OPTIONAL_ASSETS__);
const catalog = base + "data/catalog.v1.json";
const localizedSource = base + "data/source-text/";
const localizedSourceCache = "voltura-swim-source-text:" + base;
const shellAssets = assets.filter(asset => asset.includes("/assets/index-"));
const matchesShell = html => shellAssets.every(asset => html.includes(asset));

async function expectedData(response, path) {
  if (response?.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") return false;
  try {
    const payload = await response.clone().json();
    if (payload?.version !== 1) return false;
    if (path === catalog) {
      return Array.isArray(payload.facilities) && Array.isArray(payload.directories) &&
        typeof payload.generatedAt === "string" && Number.isFinite(Date.parse(payload.generatedAt));
    }
    return path === localizedSource + payload.locale + ".v1.json" &&
      typeof payload.locale === "string" && payload.texts !== null &&
      typeof payload.texts === "object" && !Array.isArray(payload.texts);
  } catch {
    return false;
  }
}

async function openRuntimeCache(name) {
  try { return await caches.open(name); }
  catch { return undefined; }
}

async function cachedResponse(cache, key) {
  try { return await cache?.match(key, { ignoreVary: true }); }
  catch { return undefined; }
}

async function cacheResponse(cache, key, response) {
  try { await cache?.put(key, response.clone()); }
  catch { /* The current response is still available if storage is unavailable or full. */ }
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(asset => new Request(asset, { cache: "reload" })));
    const root = await cache.match(base, { ignoreVary: true });
    if (!root || !matchesShell(await root.text())) throw new Error("App shell and update files do not match");
    if (!await expectedData(await cache.match(catalog, { ignoreVary: true }), catalog)) throw new Error("Invalid app catalogue");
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
  const navigation = event.request.mode === "navigate";
  if (navigation || data) {
    const preserve = async () => {
      const cache = await openRuntimeCache(url.pathname.startsWith(localizedSource) ? localizedSourceCache : cacheName);
      const fallback = async () => await cachedResponse(cache, event.request) ??
        (navigation ? await cachedResponse(cache, base) : undefined);
      try {
        const response = await fetch(event.request, { signal: AbortSignal.timeout(8500) });
        if (navigation && response.status === 404) return response;
        if (!response.ok) return await cachedResponse(cache, event.request) ?? response;
        if (data) {
          if (!await expectedData(response, url.pathname)) {
            return await cachedResponse(cache, event.request) ?? new Response("", { status: 503 });
          }
          await cacheResponse(cache, event.request, response);
        } else if (response.headers.get("content-type")?.includes("text/html")) {
          const html = await response.clone().text();
          if (!matchesShell(html)) return await fallback() ?? response;
          await cacheResponse(cache, event.request, response);
        }
        return response;
      } catch {
        return await fallback() ?? new Response("", { status: 503 });
      }
    };
    event.respondWith(preserve());
  } else if (assets.includes(url.pathname) || optionalAssets.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await openRuntimeCache(cacheName);
      const cached = await cachedResponse(cache, url.pathname);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok && optionalAssets.has(url.pathname)) await cacheResponse(cache, url.pathname, response);
      return response;
    })());
  }
});
