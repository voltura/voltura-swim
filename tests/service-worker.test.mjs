import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const origin = "https://example.test";
const catalogue = "/data/catalog.v1.json";
const translations = "/data/source-text/en.v1.json";
const entry = "/assets/index-test.js";
const icon = "/icons/test/icon-192.png";
const logo = "/operators/municipality.svg";
const shell = '<script src="' + entry + '"></script>';
const json = data => new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json; charset=utf-8" } });
const catalogWith = id => ({ version: 1, generatedAt: "2026-12-02T00:00:00Z", facilities: [{ id }], directories: [] });
const script = (await readFile(new URL("../scripts/sw.template.js", import.meta.url), "utf8"))
  .replace("__BASE__", JSON.stringify("/"))
  .replace("__REVISION__", "test")
  .replace("__ASSETS__", JSON.stringify(["/", entry, catalogue]))
  .replace("__OPTIONAL_ASSETS__", JSON.stringify([icon, logo]));

function worker(network, stored = new Map(), failure) {
  const handlers = new Map();
  class WorkerRequest extends Request {
    constructor(url, options) { super(new URL(url, origin), options); }
  }
  const key = request => new URL(request.url ?? request, origin).pathname;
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
      for (const request of requests) await cache.put(request, await network(key(request)));
    },
  };
  runInNewContext(script, {
    Request: WorkerRequest, Response, URL, AbortSignal,
    self: { location: { origin }, addEventListener: (event, listener) => handlers.set(event, listener) },
    caches: { async open() { if (failure === "open") throw new Error("Cache unavailable"); return cache; } },
    fetch: request => network(key(request)),
  });
  return {
    fetch(path, mode = "same-origin") {
      let response;
      handlers.get("fetch")({
        request: { url: origin + path, method: "GET", mode },
        respondWith: pending => { response = pending; },
      });
      return response;
    },
    install() {
      let installation;
      handlers.get("install")({ waitUntil: pending => { installation = pending; } });
      return installation;
    },
  };
}

test("network responses survive cache open, read and write failures", async () => {
  for (const failure of ["open", "match", "put"]) {
    const stored = new Map([[catalogue, json(catalogWith("stale"))]]);
    const app = worker(path => path === catalogue ? json(catalogWith("fresh")) : new Response(shell, { headers: { "Content-Type": "text/html" } }),
      stored, failure);
    assert.deepEqual(await (await app.fetch(catalogue)).json(), catalogWith("fresh"), failure);
    assert.equal(await (await app.fetch("/", "navigate")).text(), shell, failure);
    assert.ok((await app.fetch(icon)).ok, failure);
  }
});

test("bad catalogue responses preserve the last valid data for offline browsing", async () => {
  for (const invalid of [
    () => new Response("<html>Intermediary page</html>", { headers: { "Content-Type": "text/html" } }),
    () => new Response("{", { headers: { "Content-Type": "application/json" } }),
    () => json({ ...catalogWith("invalid"), generatedAt: "not a date" }),
    () => json({ ...catalogWith("invalid"), version: 2 }),
  ]) {
    const stored = new Map([[catalogue, json(catalogWith("offline"))]]);
    const app = worker(invalid, stored);
    assert.deepEqual(await (await app.fetch(catalogue)).json(), catalogWith("offline"));
    assert.deepEqual(await stored.get(catalogue).clone().json(), catalogWith("offline"));
  }
  assert.equal((await worker(() => json({})).fetch(catalogue)).status, 503);
});

test("a translation response must match the requested language before it replaces the old copy", async () => {
  const english = { version: 1, locale: "en", texts: { test: "Old" } };
  const stored = new Map([[translations, json(english)]]);
  const mismatched = worker(() => json({ ...english, locale: "de" }), stored);
  assert.deepEqual(await (await mismatched.fetch(translations)).json(), english);
  assert.deepEqual(await stored.get(translations).clone().json(), english);

  const updated = { ...english, texts: { test: "New" } };
  const app = worker(() => json(updated), stored);
  assert.deepEqual(await (await app.fetch(translations)).json(), updated);
  assert.deepEqual(await stored.get(translations).clone().json(), updated);
});

test("a worker with an invalid preloaded catalogue cannot become ready", async () => {
  const app = data => worker(path => path === catalogue ? json(data) : new Response(shell));
  await assert.rejects(app({ version: 1 }).install(), /Invalid app catalogue/);
  await app(catalogWith("preloaded")).install();
});

test("operator logos are cached on demand and a missing logo cannot prevent installation", async () => {
  const stored = new Map();
  let logoAvailable = false;
  const app = worker(path => {
    if (path === catalogue) return json(catalogWith("preloaded"));
    if (path === logo) {
      if (!logoAvailable) throw new Error("Cannot fetch operator logo");
      return new Response("<svg/>", { headers: { "Content-Type": "image/svg+xml" } });
    }
    return new Response(shell);
  }, stored);
  await app.install();
  assert.ok(stored.has(catalogue));
  assert.ok(!stored.has(logo));

  logoAvailable = true;
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
  logoAvailable = false;
  assert.equal(await (await app.fetch(logo)).text(), "<svg/>");
});

test("detail navigations use the verified shell if the network is offline or serves a different revision", async () => {
  const absentDetail = "/bad/unvisited/";
  const cachedDetail = "/bad/visited/";
  const oldDetail = '<title>Visited pool</title>' + shell;
  const newDetail = '<script src="/assets/index-new.js"></script>';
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

test("a successful detail route is usable and an online 404 stays a 404 with a cached stale copy", async () => {
  const detail = "/bad/visited/";
  const stored = new Map();
  const live = worker(() => new Response(shell, { headers: { "Content-Type": "text/html" } }), stored);
  assert.equal((await live.fetch(detail, "navigate")).status, 200);
  assert.ok(stored.has(detail));

  const missing = worker(() => new Response("Not found", { status: 404 }), stored);
  const response = await missing.fetch(detail, "navigate");
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "Not found");
});
