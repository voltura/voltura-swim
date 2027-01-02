import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { brotliDecompressSync } from "node:zlib";
import { expired, inspectRelease, nextRelease, publish, publishWithRetry, sftpRequest, verifyHttps } from "../deploy/lenovo-refresh/publish-release.mjs";
import { awaitHostedMarkets, verifyHostedMarket, HOSTED_PUBLICATION_WAIT_MS } from "../scripts/check-nordic-publication.mjs";
import { facilityThumbnails } from "../src/photos.ts";

test("an Åland candidate is isolated from Sweden and staging keeps the production review gate", async t => {
  const directory = await mkdtemp(join(tmpdir(), "swim-aland-publication-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
  const writeCandidate = async catalogue => {
    await writeFile(join(directory, "catalog.v1.json"), JSON.stringify(catalogue));
    await writeFile(join(directory, "facility-ids.v1.json"), JSON.stringify({
      version: 1, generatedAt: catalogue.generatedAt, ids: catalogue.facilities.map(({ id }) => id).sort(),
    }));
  };
  const preview = { ...snapshot, coverage: snapshot.coverage.map(entry => entry.municipalityCode === "478"
    ? { ...entry, status: "in review" } : entry) };
  await writeCandidate(preview);
  assert.equal((await inspectRelease(directory, "ax", true)).catalogue.market, "ax");
  await assert.rejects(inspectRelease(directory, "ax"), /Finish the municipality coverage review/);
  await assert.rejects(inspectRelease(directory), /Invalid Swedish catalogue/);
  await assert.rejects(inspectRelease(directory, "fi", true), /Invalid Swim catalogue for fi/);
  const photo = [...facilityThumbnails(snapshot.facilities).values()][0];
  const hash = "a".repeat(64);
  snapshot.cardThumbnails = { [photo.url]: `https://voltura.se/swim/data/ax/thumbs/${hash}` };
  await writeCandidate(snapshot);
  assert.deepEqual((await inspectRelease(directory, "ax")).catalogue.cardThumbnails, snapshot.cardThumbnails);
  snapshot.cardThumbnails[photo.url] = `https://voltura.se/swim/data/fi/thumbs/${hash}`;
  await writeCandidate(snapshot);
  await assert.rejects(inspectRelease(directory, "ax"), /Invalid Swim catalogue for ax/);
});

test("Pages requires the hosted market, venue index, and cache headers to match its catalogue", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
  const { generatedAt } = catalogue;
  const release = "20261208T050000000Z";
  const pointer = { version: 1, release, generatedAt, publishedAt: generatedAt };
  const index = { version: 1, generatedAt, ids: catalogue.facilities.map(({ id }) => id).sort() };
  const base = "https://voltura.se/swim/staging/data/ax/";
  const request = (files = {}, headers = {}) => async (url, options) => {
    assert.equal(options.headers.Origin, "https://swim.voltura.se");
    const data = {
      [base + "current.v1.json"]: pointer,
      [base + "releases/" + release + "/catalog.v1.json"]: catalogue,
      [base + "releases/" + release + "/facility-ids.v1.json"]: index,
      ...files,
    };
    assert.ok(url in data, url);
    return Response.json(data[url], {
      headers: { "access-control-allow-origin": options.headers.Origin,
        "cache-control": url.endsWith("/current.v1.json") ? "no-cache, max-age=0" : "public, max-age=31536000, immutable",
        ...headers },
    });
  };
  assert.deepEqual(await verifyHostedMarket("ax", catalogue, { staging: true, request: request() }),
    { release, count: catalogue.facilities.length });
  let first = true;
  const hosted = request();
  const intermittent = async (url, options) => {
    if (first) {
      first = false;
      throw new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
    }
    return hosted(url, options);
  };
  assert.deepEqual(await verifyHostedMarket("ax", catalogue, { staging: true, request: intermittent }),
    { release, count: catalogue.facilities.length });
  const badIndex = { ...index, ids: index.ids.slice(1) };
  await assert.rejects(verifyHostedMarket("ax", catalogue, { staging: true,
    request: request({ [base + "releases/" + release + "/facility-ids.v1.json"]: badIndex }) }), /index disagree/u);
  const expected = { ...catalogue, facilities: catalogue.facilities.slice(1) };
  await assert.rejects(verifyHostedMarket("ax", expected, { staging: true, request: request() }), /inventory differs/u);
  await assert.rejects(verifyHostedMarket("ax", catalogue, { staging: true,
    request: request({}, { "content-type": "text/html" }) }), /unexpected content type/u);
});

test("Pages waits for a consistent previous catalogue, never accepts a wrong inventory or invalid review", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const old = { ...catalogue, facilities: catalogue.facilities.slice(1) };
  const expected = new Map([["fi", catalogue]]);
  const release = "20261208T050000000Z";
  const request = (choose, badIndex = false) => async (url, options) => {
    const current = choose();
    const generatedAt = current.generatedAt;
    const ids = current.facilities.map(({ id }) => id).sort();
    const data = url.endsWith("/current.v1.json")
      ? { version: 1, release, generatedAt, publishedAt: generatedAt }
      : url.endsWith("/catalog.v1.json") ? current : { version: 1, generatedAt, ids: badIndex ? ids.slice(1) : ids };
    return Response.json(data, { headers: {
      "access-control-allow-origin": options.headers.Origin,
      "cache-control": url.endsWith("/current.v1.json") ? "no-cache" : "immutable",
    } });
  };
  let clock = 0;
  let live = old;
  const delays = [], verified = [], pending = [], errors = [];
  const opts = { now: () => clock, waitMs: 120_000,
    pause: async ms => { delays.push(ms); clock += ms; live = catalogue; },
    onVerified: (market, result) => verified.push([market, result.count]),
    onPending: (market, error) => pending.push([market, error.message]),
    onError: (market, error) => errors.push([market,error.message]) };
  assert.equal(await awaitHostedMarkets(expected, { ...opts, request: request(() => live) }), true);
  assert.deepEqual(delays, [60_000]);
  assert.deepEqual(verified, [["fi", catalogue.facilities.length]]);
  assert.equal(pending.length, 1);
  assert.match(pending[0][1], /inventory differs/u);
  assert.deepEqual(errors, []);

  // A normal collector that began immediately before activation can only
  // publish the matching inventory on the next 30-minute cycle. Preserve
  // the exact inventory gate, but allow that cycle plus its source work.
  clock = 0; delays.length = 0; verified.length = 0; pending.length = 0; errors.length = 0;
  assert.equal(await awaitHostedMarkets(expected, { ...opts, waitMs: HOSTED_PUBLICATION_WAIT_MS,
    pause: async ms => { clock += ms; },
    request: request(() => clock < 38 * 60_000 ? old : catalogue),
  }), true);
  assert.equal(clock, 38 * 60_000);
  assert.equal(pending.length, 38);
  assert.deepEqual(errors, []);
  assert.deepEqual(verified, [["fi", catalogue.facilities.length]]);

  // If a later publication supersedes the verified inventory after the wait,
  // the final gate catches it rather than deploying the obsolete inventory.
  clock = 0; delays.length = 0; errors.length = 0; verified.length = 0;
  let completed = false;
  assert.equal(await awaitHostedMarkets(expected, { ...opts,
    request: request(() => clock === 0 || completed ? old : catalogue),
    onVerified: () => { completed = true; },
  }), false);
  assert.deepEqual(delays, [60_000]);
  assert.match(errors[0][1], /inventory differs/u);

  // Deadline expiry may never turn the internally consistent wrong inventory into success.
  clock = 0; delays.length = 0; errors.length = 0; verified.length = 0;
  assert.equal(await awaitHostedMarkets(expected, { ...opts, waitMs: 60_000, request: request(() => old) }), false);
  assert.deepEqual(delays, [60_000]);
  assert.deepEqual(verified, []);
  assert.match(errors[0][1], /inventory differs/u);

  // The actual pointer/index disagreement is a hard failure, not a pending release.
  clock = 0; delays.length = 0; errors.length = 0;
  assert.equal(await awaitHostedMarkets(expected, { ...opts, request: request(() => catalogue, true) }), false);
  assert.deepEqual(delays, []);
  assert.match(errors[0][1], /index disagree/u);

  // The current correct inventory still requires its full dated-source review.
  const unreviewed = structuredClone(catalogue);
  delete unreviewed.facilities[0].sections[0].sources.facts.checkedAt;
  errors.length = 0;
  assert.equal(await awaitHostedMarkets(expected, { ...opts, request: request(() => unreviewed) }), false);
  assert.deepEqual(delays, []);
  assert.match(errors[0][1], /Invalid Swim catalogue|Missing dated source/u);
});

test("the Brotli catalogue must have the right encoding, MIME type and decoded bytes", async () => {
  const headers = { "access-control-allow-origin": "https://swim.voltura.se", "cache-control": "public, immutable",
    "content-type": "application/json", "content-encoding": "br" };
  const expected = Buffer.from('{"version":1}');
  const verify = (overrides = {}, decoded = expected) => verifyHttps("https://example.test/", "releases/id/catalog.v1.json.br",
    expected, async () => new Response(decoded, { headers: { ...headers, ...overrides } }), async () => {});
  await verify();
  await assert.rejects(verify({ "content-encoding": "gzip" }), /Brotli JSON headers/u);
  await assert.rejects(verify({ "content-type": "application/octet-stream" }), /Brotli JSON headers/u);
  await assert.rejects(verify({}, "{}"), /HTTPS content mismatch/u);
});

test("a newly uploaded dictionary waits, retries a delayed 404, and still requires matching bytes", async () => {
  const headers = { "access-control-allow-origin": "https://swim.voltura.se", "cache-control": "public, immutable" };
  const waits = [];
  let attempts = 0;
  const run = bytes => verifyHttps("https://example.test/", "releases/id/source-text/nb.v1.json", bytes,
    async () => ++attempts < 3 ? new Response("", { status: 404 }) : new Response("contents", { headers }),
    async ms => { waits.push(ms); });
  await run(Buffer.from("contents"));
  assert.deepEqual(waits, [1000, 2000, 4000]);
  await assert.rejects(run(Buffer.from("wrong")), /expected 5 bytes.*received 8 bytes/u);
});

test("release IDs advance and retention is strictly more than ten minutes", () => {
  const now = Date.parse("2026-12-03T08:30:00Z");
  assert.equal(nextRelease(now - 100, nextRelease(now)), "20261203T083000001Z");
  const active = { release: nextRelease(now), publishedAt: new Date(now).toISOString() };
  const prior = ms => ({ release: nextRelease(now - ms), publishedAt: new Date(now - ms).toISOString() });
  assert.equal(expired(prior(600000), active), false);
  assert.equal(expired(prior(600001), active), true);
  assert.equal(expired(active, active), false);
});

test("confirmation of an activated pointer retries a transport failure and a delayed 404", async () => {
  const headers = { "access-control-allow-origin": "https://swim.voltura.se", "cache-control": "no-cache" };
  const waits = [];
  let attempts = 0;
  await verifyHttps("https://example.test/", "current.v1.json", Buffer.from("pointer"), async () => {
    switch (++attempts) {
      case 1: throw new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
      case 2: return new Response("", { status: 404 });
      default: return new Response("pointer", { headers });
    }
  }, async ms => { waits.push(ms); });
  assert.deepEqual(waits, [1000, 2000, 4000]);
});

test("an exhausted rate limit passes the server's retry delay to the publisher", async () => {
  const waits = [];
  await assert.rejects(verifyHttps("https://example.test/", "current.v1.json", Buffer.from("pointer"),
    async () => new Response("", { status: 429, headers: { "retry-after": "20" } }),
    async ms => { waits.push(ms); }), { code: "PUBLICATION_TRANSPORT", retryAfter: 20 });
  assert.deepEqual(waits, [1000, 20_000, 20_000]);
});

test("HTTPS pointer confirmation retries a valid older pointer and rejects an unexpected newer pointer", async () => {
  const headers = { "access-control-allow-origin": "https://swim.voltura.se", "cache-control": "no-cache" };
  const pointer = time => JSON.stringify({
    version: 1, release: nextRelease(Date.parse(time)), publishedAt: time, generatedAt: time,
  });
  const prior = pointer("2026-12-03T08:00:00Z");
  const expected = pointer("2026-12-03T08:30:00Z");
  const newer = pointer("2026-12-03T09:00:00Z");
  const waits = [];
  let attempts = 0;
  const verify = request => verifyHttps("https://example.test/", "current.v1.json", Buffer.from(expected),
    request, async ms => { waits.push(ms); });
  await verify(async () => new Response(++attempts === 1 ? prior : expected, { headers }));
  assert.deepEqual(waits, [1000, 2000]);
  waits.length = 0;
  await assert.rejects(verify(async () => new Response(newer, { headers })), /HTTPS content mismatch/u);
  assert.deepEqual(waits, [1000]);
  waits.length = 0;
  await assert.rejects(verify(async () => new Response(prior, { headers })), /HTTPS content mismatch/u);
  assert.deepEqual(waits, [1000, 2000, 4000]);
});

test("an unresponsive SFTP request closes its connection and can be retried", async () => {
  let closed = false;
  await assert.rejects(sftpRequest("writeFile", () => new Promise(() => {}), () => { closed = true; }, 5), {
    code: "PUBLICATION_TRANSPORT",
    message: /SFTP writeFile timed out/u,
  });
  assert.ok(closed);
});

test("failed uploads retry on a new connection and uncertain activation reconciles only journaled pointers", async t => {
  const state = await mkdtemp(join(tmpdir(), "swim-publication-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const catalogue = await readFile(new URL("../public/data/catalog.v1.json", import.meta.url));
  const data = JSON.parse(catalogue);
  const index = { version: 1, generatedAt: data.generatedAt, ids: data.facilities.map(f => f.id).sort() };
  const candidate = join(state, "candidate");
  async function build() {
    await mkdir(candidate, { recursive: true });
    await writeFile(join(candidate, "catalog.v1.json"), catalogue);
    await writeFile(join(candidate, "facility-ids.v1.json"), JSON.stringify(index));
  }
  const files = new Map(), folders = new Set(["releases"]);
  let mode = "upload", denyCleanup = false;
  const pruned = [];
  const remote = {
    async get(path) { return files.get(path); },
    async dir(path) { assert.ok(folders.has(path)); },
    async exists(path) { return folders.has(path) || files.has(path); },
    async verifyNoPointer() { assert.ok(!files.has("current.v1.json")); },
    async mkdir(path) { assert.ok(!folders.has(path)); folders.add(path); },
    async put(path, bytes) { files.set(path, bytes); },
    async verify(path, bytes) {
      if (mode === "upload" && path.endsWith("facility-ids.v1.json")) throw Error("upload interrupted");
      if (mode === "retry" && path.endsWith("facility-ids.v1.json")) {
        mode = "success";
        throw Object.assign(new Error("temporary upload outage"), { code: "PUBLICATION_TRANSPORT" });
      }
      if (mode === "uncertain" && path === "current.v1.json") throw Error("activation uncertain");
      if (mode === "unencoded" && path.endsWith(".br")) throw Error("Host has no Brotli rule");
      assert.deepEqual(bytes, path.endsWith(".br") ? brotliDecompressSync(files.get(path)) : files.get(path));
    },
    async activate(temp) {
      if (mode === "before-rename") throw Error("connection lost before rename");
      files.set("current.v1.json", files.get(temp));
      files.delete(temp);
    },
    async prune(id) {
      if (denyCleanup) throw Error("cleanup unavailable");
      pruned.push(id);
      folders.delete("releases/" + id);
      for (const file of files.keys()) if (file.startsWith("releases/" + id + "/")) files.delete(file);
    },
    async removeTemp(id) { files.delete(".current-" + id + ".json"); },
  };
  const ledger = async () => JSON.parse(await readFile(join(state, "publication.json")));
  await build();
  await assert.rejects(publish(remote, state, candidate), /upload interrupted/u);
  assert.deepEqual(await readdir(join(state, "snapshots")), []);
  assert.equal(folders.size, 1);
  denyCleanup = true;
  await build();
  await assert.rejects(publish(remote, state, candidate), /upload interrupted/u);
  const abandoned = (await ledger()).uploading;
  assert.ok(abandoned);
  denyCleanup = false;
  mode = "success";
  await build();
  await publish(remote, state, candidate);
  const confirmed = (await ledger()).active.release;
  assert.ok(pruned.includes(abandoned));
  assert.equal((await ledger()).active.catalogueEncoding, "br");
  const original = "releases/" + confirmed + "/catalog.v1.json";
  assert.deepEqual(brotliDecompressSync(files.get(original + ".br")), files.get(original));
  assert.deepEqual(await readdir(join(state, "snapshots")), [confirmed]);
  await build();
  mode = "uncertain";
  await assert.rejects(publish(remote, state, candidate), /activation uncertain/u);
  const pending = (await ledger()).pending.release;
  await assert.rejects(publish(remote, state, candidate), /activation uncertain/u);
  assert.deepEqual((await readdir(join(state, "snapshots"))).sort(), [confirmed, pending].sort());
  assert.ok(folders.has("releases/" + confirmed) && folders.has("releases/" + pending));
  mode = "success";
  const pendingPointer = files.get("current.v1.json");
  files.set("current.v1.json", Buffer.from("unexpected publisher"));
  await assert.rejects(publish(remote, state, candidate), /Remote pointer differs/u);
  assert.equal((await ledger()).pending.release, pending);
  files.set("current.v1.json", pendingPointer);
  await publish(remote, state, candidate);
  assert.equal((await ledger()).active.release, pending);
  assert.equal((await ledger()).pending, undefined);

  mode = "before-rename";
  await assert.rejects(publish(remote, state, candidate), /lost before rename/u);
  const beforeRename = (await ledger()).pending.release;
  assert.equal(JSON.parse(files.get("current.v1.json")).release, pending);
  mode = "success";
  await publish(remote, state, candidate);
  assert.equal(JSON.parse(files.get("current.v1.json")).release, beforeRename);
  assert.equal((await ledger()).active.release, beforeRename);

  mode = "retry";
  const waits = [];
  let opened = 0, closed = 0;
  await publishWithRetry(async () => {
    opened++;
    return { ...remote, close: () => { closed++; } };
  }, state, candidate, undefined, async ms => { waits.push(ms); });
  assert.deepEqual([opened, closed, waits], [2, 2, [15_000]]);
  assert.equal((await ledger()).uploading, undefined);
  assert.equal(JSON.parse(files.get("current.v1.json")).release, (await ledger()).active.release);

  // The host can still serve the ordinary file while the new rule rolls out.
  mode = "unencoded";
  await build();
  await publish(remote, state, candidate);
  const ordinary = JSON.parse(files.get("current.v1.json"));
  assert.equal(ordinary.catalogueEncoding, undefined);
  assert.deepEqual(files.get("releases/" + ordinary.release + "/catalog.v1.json"), catalogue);
});

test("refresh carries forward eligible confirmed thumbnails when the local index is corrupt or the budget runs out", async t => {
  const state = await mkdtemp(join(tmpdir(), "swim-publish-thumbnails-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const data = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url)));
  const facilityIndex = { version: 1, generatedAt: data.generatedAt, ids: data.facilities.map(f => f.id).sort() };
  const candidate = join(state, "candidate");
  const files = new Map(), folders = new Set(["releases"]);
  const remote = {
    url: "https://voltura.se/swim/data/",
    get: path => files.get(path),
    dir: path => assert.ok(folders.has(path)),
    exists: path => folders.has(path) || files.has(path),
    mkdir: path => folders.add(path),
    put: (path, bytes) => files.set(path, bytes),
    verify: (path, bytes) => assert.deepEqual(path.endsWith(".br") ? brotliDecompressSync(files.get(path)) : files.get(path), bytes),
    activate: path => files.set("current.v1.json", files.get(path)),
  };
  const [photo] = facilityThumbnails(data.facilities).values();
  const prefix = remote.url + "thumbs/";
  const confirmedRefs = { [photo.url]: prefix + "1".repeat(64), "https://pool.example/removed.jpg": prefix + "2".repeat(64) };
  async function build(thumbnails) {
    await mkdir(candidate, { recursive: true });
    await writeFile(join(candidate, "catalog.v1.json"), JSON.stringify({ ...data, cardThumbnails: thumbnails }));
    await writeFile(join(candidate, "facility-ids.v1.json"), JSON.stringify(facilityIndex));
  }
  await build(confirmedRefs);
  await publish(remote, state, candidate);

  for (const thumbnailOptions of [
    { budgetMs: 0 },
    { deadlineMs: Date.now() - 1 },
    { budgetMs: 250 },
  ]) {
    const indexPath = join(state, "thumbnails.json");
    await writeFile(indexPath, "invalid index");
    let opened = false;
    remote.openThumbnails = () => {
      opened = true;
      return new Promise(() => {});
    };
    await build();
    await publish(remote, state, candidate, thumbnailOptions);
    assert.equal(opened, thumbnailOptions.budgetMs > 0);
    const { release } = JSON.parse(files.get("current.v1.json"));
    assert.deepEqual(JSON.parse(files.get("releases/" + release + "/catalog.v1.json")).cardThumbnails, {
      [photo.url]: confirmedRefs[photo.url],
    });
  }
});
