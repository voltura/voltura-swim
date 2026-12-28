import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const origin = "https://example.test";
const entry = "/assets/index-test.js";
const style = "/assets/index-test.css";
const icon = "/icons/test/icon-192.png";
const logo = "/operators/municipality.svg";
const shell = '<meta name="voltura-swim-revision" content="test"><script src="' + entry + '"></script><link href="' + style + '">';
function asset(path) {
  if (path === "/") return new Response(shell, { headers: { "content-type": "text/html; charset=utf-8" } });
  if (path === style) return new Response("html {}", { headers: { "content-type": "text/css" } });
  return new Response("export {};", { headers: { "content-type": "application/javascript; charset=utf-8" } });
}
const script = (await readFile(new URL("../scripts/sw.template.js", import.meta.url), "utf8"))
  .replace("__BASE__", JSON.stringify("/"))
  .replace("__REVISION__", "test")
  .replace("__ASSETS__", JSON.stringify(["/", entry, style]))
  .replace("__OPTIONAL_ASSETS__", JSON.stringify([icon, logo, "/assets/label-de-fr42.js"]));

function worker(network, stored = new Map(), failure, timeout = AbortSignal.timeout, any = AbortSignal.any) {
  const handlers = new Map();
  class WorkerRequest extends Request {
    constructor(url, options) { super(new URL(url, origin), options); }
  }
  const key = request => {
    const url = new URL(request.url ?? request, origin);
    return url.pathname + url.search;
  };
  const cache = {
    async match(request) {
      if (failure === "match") throw new Error("Cache read failed");
      return stored.get(key(request))?.clone();
    },
    async put(request, response) {
      if (failure === "put") throw new DOMException("Cache is full", "QuotaExceededError");
      stored.set(key(request), response);
    },
    async addAll(requests) {
      for (const request of requests) await cache.put(request, await network(key(request), { signal: request.signal }));
    },
  };
  runInNewContext(script, {
    Request: WorkerRequest, Response, URL, AbortController, AbortSignal: { any, timeout },
    self: { location: { origin }, addEventListener: (event, listener) => handlers.set(event, listener) },
    caches: { async open() { if (failure === "open") throw new Error("Cache unavailable"); return cache; } },
    fetch: (request, options) => network(key(request), options),
  });
  return {
    fetch(path, mode = "same-origin") {
      let response;
      handlers.get("fetch")({
        request: { url: origin + path, method: "GET", mode, signal: new AbortController().signal },
        respondWith: pending => { response = pending; },
      });
      return response;
    },
    install() {
      let installation;
      handlers.get("install")({ waitUntil: pending => { installation = pending; } });
      return installation;
    },
    cacheLanguage(locale) {
      let result;
      handlers.get("message")({ data: { type: "CACHE_LANGUAGE", locale }, waitUntil: pending => { result = pending; } });
      return result;
    },
    finishAppRequests() {
      handlers.get("message")({ data: { type: "FINISH_APP_REQUESTS" } });
    },
  };
}

test("network responses survive cache open, read and write failures", async () => {
  for (const failure of ["open", "match", "put"]) {
    const app = worker(() => new Response(shell, { headers: { "Content-Type": "text/html" } }), new Map(), failure);
    assert.equal(await (await app.fetch("/", "navigate")).text(), shell, failure);
    assert.ok((await app.fetch(icon)).ok, failure);
  }
});

test("upgrading preserves the former Pages catalogue before evicting its shell", async () => {
  const contents = new Map(), events = new Map();
  const previous = "voltura-swim:/:old";
  contents.set(previous, new Map([["/data/catalog.v1.json", Response.json({ generatedAt: "previous" })]]));
  const caches = {
    keys: async () => [...contents.keys()],
    delete: async key => contents.delete(key),
    async open(name) {
      if (!contents.has(name)) contents.set(name, new Map());
      const entries = contents.get(name);
      return { match: async path => entries.get(path)?.clone(), put: async (path, response) => entries.set(path, response) };
    },
  };
  runInNewContext(script, { AbortController, caches, self: { addEventListener: (key, fn) => events.set(key, fn), clients: { claim() {} } } });
  let pending;
  events.get("activate")({ waitUntil(task) { pending = task; } });
  await pending;
  assert.equal(contents.has(previous), false);
  assert.equal((await contents.get("voltura-swim-live-v1:/").get("/data/catalog.v1.json").json()).generatedAt, "previous");
});

test("an update takes control and retains the old catalogue if offline migration has no space", async () => {
  const events = new Map();
  const previous = "voltura-swim:/:old";
  let deleted = false, claimed = false;
  const caches = {
    keys: async () => [previous],
    delete: async () => { deleted = true; },
    async open(name) {
      if (name === previous) return { match: async () => Response.json({ generatedAt: "previous" }) };
      return { match: async () => undefined, put: async () => { throw new DOMException("Cache is full", "QuotaExceededError"); } };
    },
  };
  runInNewContext(script, { AbortController, caches, self: {
    addEventListener: (key, fn) => events.set(key, fn), clients: { claim() { claimed = true; } },
  } });
  let pending;
  events.get("activate")({ waitUntil(task) { pending = task; } });
  await pending;
  assert.equal(claimed, true);
  assert.equal(deleted, false);
});

test("operator logos are cached on demand and a missing logo cannot prevent installation", async () => {
  const stored = new Map();
  let logoAvailable = false;
  const app = worker(path => {
    if (path === logo) {
      if (!logoAvailable) throw new Error("Cannot fetch operator logo");
      return new Response("<svg/>", { headers: { "Content-Type": "image/svg+xml" } });
    }
    return asset(path);
  }, stored);
  await app.install();
  assert.ok(stored.has("/"));
  assert.ok(!stored.has(logo));

  logoAvailable = true;
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
  logoAvailable = false;
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
});

test("an uncached operator logo has a bounded network deadline", async () => {
  const reason = new DOMException("Logo download timed out", "TimeoutError");
  const app = worker((_path, options) => options.signal.throwIfAborted(), new Map(), undefined, milliseconds => {
    assert.ok(milliseconds > 0 && milliseconds < 10_000);
    return AbortSignal.abort(reason);
  });
  await assert.rejects(app.fetch(logo), { name: reason.name, message: reason.message });
});

test("optional assets load on browsers without AbortSignal.any", async () => {
  const app = worker((_path, options) => {
    assert.ok(options.signal instanceof AbortSignal);
    return new Response("<svg/>");
  }, new Map(), undefined, AbortSignal.timeout, null);
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
});

test("an update aborts outgoing downloads and leaves subsequent requests usable", { timeout: 5000 }, async () => {
  for (const any of [AbortSignal.any, null]) {
    const started = Promise.withResolvers();
    let first = true;
    const app = worker((_path, { signal }) => {
      if (!first) return new Response("<svg/>");
      first = false;
      started.resolve();
      return new Promise((resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    }, new Map(), undefined, AbortSignal.timeout, any);
    const request = app.fetch(logo);
    await started.promise;
    app.finishAppRequests();
    await assert.rejects(request, { name: "AbortError" });
    assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
  }
});

test("a stalled shell download has a deadline during installation", async () => {
  const reason = new DOMException("Shell download timed out", "TimeoutError");
  const app = worker((_path, options) => options.signal.throwIfAborted(), new Map(), undefined, milliseconds => {
    assert.ok(milliseconds <= 30_000);
    return AbortSignal.abort(reason);
  });
  await assert.rejects(app.install(), { name: reason.name, message: reason.message });
});

test("detail navigations use the verified shell if the network is offline or serves a different revision", async () => {
  const absentDetail = "/bad/unvisited/";
  const cachedDetail = "/bad/visited/";
  const oldDetail = '<title>Visited pool</title>' + shell;
  const newDetail = shell.replace('content="test"', 'content="new"');
  const html = page => new Response(page, { headers: { "Content-Type": "text/html" } });
  const stored = new Map([["/", html(shell)], [cachedDetail, html(oldDetail)]]);
  const mixed = worker(() => html(newDetail), stored);
  assert.equal(await (await mixed.fetch(cachedDetail, "navigate")).text(), oldDetail);
  assert.equal(await (await mixed.fetch(absentDetail, "navigate")).text(), shell);
  assert.ok(!stored.has(absentDetail));

  const uncached = worker(() => html(newDetail));
  assert.equal(await (await uncached.fetch(absentDetail, "navigate")).text(), newDetail);
  const offline = worker(() => { throw new Error("Offline"); }, stored);
  assert.equal(await (await offline.fetch(absentDetail, "navigate")).text(), shell);
});

test("a live-only facility uses the shell when its static page is missing", async () => {
  const detail = "/bad/visited/";
  const stored = new Map([["/", new Response(shell)]]);
  const live = worker(() => new Response(shell, { headers: { "Content-Type": "text/html" } }), stored);
  assert.equal((await live.fetch(detail, "navigate")).status, 200);
  assert.ok(stored.has(detail));

  const missing = worker(() => new Response("Not found", { status: 404 }), stored);
  const response = await missing.fetch(detail, "navigate");
  assert.equal(response.status, 200);
  assert.equal(await response.text(), shell);
});

test("planned visits reuse the stored facility page without a new cache entry", async () => {
  const detail = "/bad/visited/";
  const stored = new Map();
  const live = worker(() => new Response(shell, { headers: { "Content-Type": "text/html" } }), stored);
  assert.equal((await live.fetch(detail + "?when=2026-12-03T13%3A30", "navigate")).status, 200);
  assert.deepEqual([...stored.keys()], [detail]);
  const offline = worker(() => { throw new Error("Offline"); }, stored);
  assert.equal(await (await offline.fetch(detail + "?when=2026-12-04T15%3A00", "navigate")).text(), shell);
});

test("standalone iPhone privacy and support pages bypass the app shell", () => {
  const app = worker(() => new Response("Privacy"), new Map([["/", new Response(shell)]]));
  for (const path of ["/ios/privacy/", "/ios/support/", "/ios/sv/privacy/", "/ios/sv/support/"]) {
    assert.equal(app.fetch(path, "navigate"), undefined);
  }
});

test("the installer refuses an HTML error page in place of its JavaScript entry", async () => {
  const app = worker(path => path !== entry ? asset(path)
    : new Response("<!doctype html><title>Error</title>", { headers: { "content-type": "text/html" } }));
  await assert.rejects(app.install(), /asset|script/iu);
});

test("a temporary HTML response for an optional logo cannot poison later cache hits", async () => {
  const items = new Map();
  let first = true;
  const app = worker(() => first ? new Response("<html>", { headers: { "content-type": "text/html" } })
    : new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } }), items);
  await app.fetch(logo);
  first = false;
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
});

test("HTML content types are case-insensitive during the release handoff", async () => {
  const old = new Map([["/", new Response(shell)]]);
  const app = worker(() => new Response("different revision", { headers: { "content-type": "Text/HTML; charset=utf-8" } }), old);
  assert.equal(await (await app.fetch("/bad/visited/", "navigate")).text(), shell);
});

test("canonical redirects are followed by the browser instead of returning the directory", async () => {
  const redirect = { type: "opaqueredirect", status: 0, ok: false };
  const app = worker(() => redirect, new Map([["/", new Response(shell)]]));
  assert.equal(await app.fetch("/bad/visited", "navigate"), redirect);
});

test("reloading a previously cached offline app asset repairs it if the entry was evicted", async () => {
  const items = new Map();
  let online = true;
  const app = worker(() => {
    if (!online) throw Error("offline");
    return new Response("export {};", { headers: { "content-type": "text/javascript" } });
  }, items);
  await app.fetch(entry);
  online = false;
  assert.equal(await (await app.fetch(entry)).text(), "export {};");
});

test("a worker cannot activate with a plain text start page or invalid module and stylesheet types", async () => {
  for (const [path, contentType] of [["/", "text/plain"], [entry, "application/json"], [style, "text/plain"]]) {
    const app = worker(url => url === path ? new Response(shell, { headers: { "content-type": contentType } }) : asset(url));
    await assert.rejects(app.install(), /shell|asset/iu, path);
  }
  await worker(asset).install();
});

test("optional images and repaired scripts cannot cache a temporary diagnostics response", async () => {
  for (const path of [logo, entry, style]) {
    const stored = new Map();
    let failed = true;
    const app = worker(() => failed ? Response.json({ retry: true })
      : path === logo ? new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } }) : asset(path), stored);
    await app.fetch(path);
    failed = false;
    assert.equal(stored.has(path), false, path);
    await app.fetch(path);
    assert.ok(stored.has(path), path);
  }
});

test("a repaired app asset replaces a cached response the browser cannot execute", async () => {
  const stored = new Map([[entry, new Response("temporarily unavailable")]]);
  const app = worker(asset, stored);
  assert.equal(await (await app.fetch(entry)).text(), "export {};");
  assert.equal(await stored.get(entry).text(), "export {};");
});

test("a public app page falls back when a proxy serves a non-document with a successful status", async () => {
  const stored = new Map([["/", asset("/")]]);
  const app = worker(() => Response.json({ retry: true }), stored);
  assert.equal(await (await app.fetch("/bad/visited/", "navigate")).text(), shell);
  assert.deepEqual(await (await app.fetch("/manifest.webmanifest", "navigate")).json(), { retry: true });
});

test("language warmup is limited to the requested reviewed asset and reuses a complete copy", async () => {
  const calls = [];
  const app = worker(async path => {
    calls.push(path);
    return asset(path);
  });
  for (const other of ["en", null, ".", "../index", "de-fr42", ["de"]]) await app.cacheLanguage(other);
  assert.deepEqual(calls, []);
  await app.cacheLanguage("de");
  await app.cacheLanguage("de");
  await app.fetch("/assets/label-de-fr42.js");
  assert.deepEqual(calls, ["/assets/label-de-fr42.js"]);
});
