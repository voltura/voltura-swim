import assert from "node:assert/strict";
import test from "node:test";
import { cachedRelease, saveRelease } from "../src/release-cache.ts";

test("a slow tab saving the previous release cannot discard the newer offline catalogue", async () => {
  const root = "https://example.test/data/";
  const old = "20261203T080000000Z", latest = "20261203T083000000Z";
  const items = new Map(), paused = Promise.withResolvers(), resume = Promise.withResolvers();
  const cache = {
    keys: async () => [...items.keys()].map(url => new Request(url)),
    match: async url => items.get(url)?.clone(),
    delete: async request => items.delete(request.url),
    async put(url, response) {
      if (url.includes(old)) { paused.resolve(); await resume.promise; }
      items.set(url, response);
    },
  };
  const first = saveRelease(cache, root, old, new Response("older"));
  await paused.promise;
  await saveRelease(cache, root, latest, new Response("newer"));
  resume.resolve();
  await first;
  const saved = await cachedRelease(cache, root, response => response.text());
  assert.equal(saved.id, latest);
  assert.equal(saved.data, "newer");
  assert.equal(items.size, 1);
});

test("offline lookup skips a damaged newer catalogue and reads a usable older release", async () => {
  const root = "https://example.test/data/";
  const old = "20261203T080000000Z", latest = "20261203T083000000Z";
  const entries = new Map([
    [root + "releases/" + old + "/catalog.v1.json", Response.json({ catalogue: "older" })],
    [root + "releases/" + latest + "/catalog.v1.json", new Response("<html>Unavailable</html>")],
  ]);
  const cache = {
    keys: async () => [...entries.keys()].map(url => new Request(url)),
    match: async url => entries.get(url)?.clone(),
  };
  assert.deepEqual(await cachedRelease(cache, root, response => response.json()), {
    id: old, data: { catalogue: "older" },
  });
});
