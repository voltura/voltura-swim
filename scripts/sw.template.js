const base = __BASE__;
const networkTimeout = 8500;
const installTimeout = 30000;
const prefix = `voltura-swim:${base}:`;
const revision = "__REVISION__";
const cacheName = prefix + revision;
const assets = __ASSETS__;
const optionalAssets = new Set(__OPTIONAL_ASSETS__);
const shellAssets = assets.filter(asset => asset.includes("/assets/index-"));
const revisionTag = `<meta name="voltura-swim-revision" content="${revision}">`;
const isHtml = response => /^text\/html(?:\s*;|$)/iu.test(response.headers.get("content-type")?.trim() ?? "");
function usableAsset(path, response) {
  if (!response?.ok || response.redirected || isHtml(response)) return false;
  const type = response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() ?? "";
  if (path.endsWith(".js")) return /^(?:(?:application|text)\/(?:x-)?(?:java|ecma)script|text\/(?:javascript1\.[0-5]|jscript|livescript))$/u.test(type);
  if (path.endsWith(".css")) return type === "text/css";
  if (/\.(?:svg|png|jpe?g|avif|webp)$/iu.test(path)) return type.startsWith("image/");
  return true;
}
const matchesShell = html => html.includes(revisionTag) && shellAssets.every(asset => html.includes(asset));
let updateRequests = new AbortController();

function networkSignal(request) {
  const signals = [request.signal, AbortSignal.timeout(networkTimeout), updateRequests.signal];
  if (AbortSignal.any) return AbortSignal.any(signals);
  const controller = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort(signal.reason);
      break;
    }
    signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true, signal: controller.signal });
  }
  return controller.signal;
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

async function appAsset(path, request) {
  const signal = networkSignal(request);
  const cache = await openRuntimeCache(cacheName);
  const cached = await cachedResponse(cache, path);
  if (usableAsset(path, cached)) return cached;
  // A pending fetch can hold up activation of a waiting service worker.
  const response = await fetch(request, { signal });
  if (usableAsset(path, response)) await cacheResponse(cache, path, response);
  return response;
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const signal = AbortSignal.timeout(installTimeout);
    await cache.addAll(assets.map(asset => new Request(asset, { cache: "reload", signal })));
    // A hosting error page may return 200 even for a missing module.
    await Promise.all(assets.filter(asset => /\.(?:js|css)$/u.test(asset)).map(async asset => {
      const file = await cache.match(asset, { ignoreVary: true });
      if (!usableAsset(asset, file)) throw new Error("Missing or invalid app asset " + asset);
    }));
    const root = await cache.match(base, { ignoreVary: true });
    if (!root?.ok || !isHtml(root) || !matchesShell(await root.text())) throw new Error("App shell and update files do not match");
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "CACHE_LANGUAGE") {
    const locale = event.data.locale;
    if (typeof locale !== "string" || !/^[a-z]{2}(?:-[A-Z]{2})?$/u.test(locale)) return;
    const prefix = base + "assets/label-" + locale + "-";
    const path = [...optionalAssets].find(asset => asset.startsWith(prefix) && asset.endsWith(".js"));
    if (path) event.waitUntil(appAsset(path, new Request(path, { cache: "force-cache" })).catch(() => {}));
  }
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
  if (event.data?.type === "GET_APP_REVISION") event.ports[0]?.postMessage(revision);
  if (event.data?.type === "FINISH_APP_REQUESTS") {
    // Let pending requests finish without cancelling requests made during a delayed handoff.
    updateRequests.abort();
    updateRequests = new AbortController();
  }
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys().catch(() => []);
    const old = names.filter(name => name !== cacheName &&
      (name.startsWith(prefix) || base === "/" && /^voltura-swim-[\da-f]{12}$/u.test(name)));
    const legacy = base + "data/catalog.v1.json";
    for (const name of old.reverse()) {
      try {
        const previous = await caches.open(name);
        const saved = await previous.match(legacy, { ignoreVary: true });
        if (saved) {
          const live = await caches.open("voltura-swim-live-v1:" + base);
          if (!await live.match(legacy)) await live.put(legacy, saved);
        }
        await caches.delete(name);
      } catch {
        // Keep a cache that could not be migrated and still take control of the app.
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  // These are standalone documents without an app revision or a directory fallback.
  if (url.pathname.startsWith(base + "ios/")) return;
  const navigation = event.request.mode === "navigate";
  if (navigation) {
    // Visit dates and area selections are interpreted by the client and share one static document.
    const cacheKey = url.pathname;
    const signal = networkSignal(event.request);
    const preserve = async () => {
      const cache = await openRuntimeCache(cacheName);
      const fallback = async () => await cachedResponse(cache, cacheKey) ??
        await cachedResponse(cache, base);
      try {
        const response = await fetch(event.request, { signal });
        if (response.type === "opaqueredirect") return response;
        if (response.status === 404) {
          if (/^(?:(?:ax|no|fi|dk|is)\/)?(?:(?:sv|nb|fi|da|is)\/)?bad\/[a-z0-9-]+\/?$/u.test(url.pathname.slice(base.length))) return await cachedResponse(cache, base) ?? response;
          return response;
        }
        if (!response.ok) return await fallback() ?? response;
        if (isHtml(response)) {
          const html = await response.clone().text();
          if (!matchesShell(html)) return await fallback() ?? response;
          await cacheResponse(cache, cacheKey, response);
        } else if (url.pathname.endsWith("/") || url.pathname.endsWith("/index.html")) {
          // A temporary diagnostics response is not a navigable app page.
          return await fallback() ?? response;
        }
        return response;
      } catch {
        return await fallback() ?? new Response("", { status: 503 });
      }
    };
    event.respondWith(preserve());
  } else if (assets.includes(url.pathname) || optionalAssets.has(url.pathname)) {
    event.respondWith(appAsset(url.pathname, event.request));
  }
});
