import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { publishCardThumbnails } from "../deploy/lenovo-refresh/card-thumbnails.mjs";

test("one run processes the entire backlog and keeps identical thumbnails at their existing URLs", async t => {
  const state = await mkdtemp(join(tmpdir(), "swim-thumbnails-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const urls = Array.from({ length: 800 }, (_, i) => "https://pool.example/pool-" + i + ".jpg");
  const catalogue = { facilities: urls.map((url, i) => ({
    id: String(i), name: "Pool " + i, sections: [{ id: "section-" + i, photos: [{ url, caption: "Pool", cover: true }] }],
  })) };
  const preview = "https://pool.example/preview.jpg";
  catalogue.facilities[5].sections[0].photos[0].preview = preview;
  const photos = new Map(urls.map(url => [url, Buffer.from(url)]));
  photos.set(preview, photos.get(urls[5]));
  photos.set(urls[3], photos.get(urls[2]));
  const legacyHash = "9".repeat(64);
  const legacy = "thumbs/" + legacyHash + "-400.webp";
  await writeFile(join(state, "thumbnails.json"), JSON.stringify({
    [urls[0]]: { hash: legacyHash, retryAt: 0 },
    [urls[1]]: { retryAt: 100_000 },
  }));
  const assets = new Map([[legacy, photos.get(urls[0])]]), directories = new Set();
  const attempted = [];
  let simulateFailures = true;
  const remote = {
    url: "https://voltura.se/swim/data/",
    exists: path => assets.has(path) || directories.has(path),
    mkdir: path => directories.add(path),
    dir: path => assert.ok(directories.has(path)),
    get: path => assets.get(path),
    putAtomic(path, bytes) {
      if (simulateFailures && bytes.equals(photos.get(urls[1]))) throw new Error("SFTP transfer failed");
      assert.ok(!assets.has(path), "An existing asset must keep its bytes");
      attempted.push(path);
      assets.set(path, bytes);
    },
  };
  const generated = [];
  const generate = async (_, url) => {
    generated.push(url);
    if (url === urls[5] || simulateFailures && url === urls[4]) {
      throw Object.assign(new Error("Encoder exited"), { stderr: Buffer.from("HTTP 404 for " + url) });
    }
    return photos.get(url);
  };
  const refs = await publishCardThumbnails(remote, state, catalogue, { now: 1, generate });
  assert.equal(generated.length, 801);
  assert.ok(generated.includes(preview));
  assert.equal(Object.keys(refs).length, 798);
  assert.equal(refs[urls[1]], undefined);
  assert.equal(refs[urls[4]], undefined);
  assert.ok(refs[urls[5]]);
  assert.equal(refs[preview], undefined);
  assert.equal(refs[urls[0]], remote.url + "thumbs/" + legacyHash);
  assert.equal(refs[urls[2]], refs[urls[3]]);
  assert.ok([...assets.keys()].filter(name => name.endsWith(".webp")).every(name => name.endsWith("-400.webp")));

  simulateFailures = false;
  const recovered = await publishCardThumbnails(remote, state, catalogue, { now: 2, generate });
  assert.equal(generated.length, 803);
  assert.equal(Object.keys(recovered).length, 800);
  const uploads = attempted.length;
  const unchanged = await publishCardThumbnails(remote, state, catalogue, { now: 16 * 86400000, generate });
  assert.deepEqual(unchanged, recovered);
  assert.equal(attempted.length, uploads);

  photos.set(urls[0], Buffer.from("New photo"));
  const changed = await publishCardThumbnails(remote, state, catalogue, { now: 32 * 86400000, generate });
  assert.equal(changed[urls[0]], remote.url + "thumbs/" + createHash("sha256").update(photos.get(urls[0])).digest("hex"));
  assert.equal(attempted.length, uploads + 1);
  assert.ok(assets.has(legacy));
});

test("the thumbnail deadline covers both SFTP setup and transfers", { timeout: 5000 }, async t => {
  const state = await mkdtemp(join(tmpdir(), "swim-thumbnail-deadline-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const url = "https://pool.example/pool.jpg";
  const catalogue = { facilities: [{ id: "pool", name: "Pool", sections: [
    { id: "section", photos: [{ url, caption: "Pool", cover: true }] },
  ] }] };
  for (const stallAt of ["setup", "transfer"]) {
    let closed = false;
    let finishTransfer;
    const remote = {
      url: "https://voltura.se/swim/data/",
      async openThumbnails() {
        return {
          close() { closed = true; },
          exists: name => name === "thumbs",
          dir: () => undefined,
          get: () => stallAt === "setup" ? new Promise(() => {}) : undefined,
          putAtomic: name => name.endsWith(".webp") ? new Promise(resolve => { finishTransfer = resolve; }) : undefined,
        };
      },
    };
    const refs = await publishCardThumbnails(remote, state, catalogue, {
      budgetMs: 100, generate: async () => Buffer.from("encoded"),
    });
    assert.ok(closed);
    assert.deepEqual(refs, {});
    if (stallAt === "transfer") {
      assert.equal(typeof finishTransfer, "function");
      finishTransfer();
    }
    const index = JSON.parse(await readFile(join(state, "thumbnails.json")));
    assert.equal(index[url].hash, undefined);
  }
});
