import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { publishCardThumbnails } from "../deploy/lenovo-refresh/card-thumbnails.mjs";

test("the publisher references both verified sizes and retains an existing thumbnail through a failed refresh", async t => {
  const state = await mkdtemp(join(tmpdir(), "swim-thumbnails-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const original = "https://pool.example/pool.jpg";
  const other = "https://other.example/pool.jpg";
  const catalogue = { facilities: [original, other].map((url, i) => ({
    id: String(i), name: "Pool " + i, sections: [{ id: "section-" + i, photos: [{ url, caption: "Pool", cover: true }] }],
  })) };
  const assets = new Map(), directories = new Set();
  const remote = {
    staging: true,
    url: "https://voltura.se/swim/staging/data/",
    exists: path => assets.has(path) || directories.has(path),
    mkdir: path => directories.add(path),
    dir: path => assert.ok(directories.has(path)),
    get: path => assets.get(path),
    putAtomic: (path, bytes) => assets.set(path, bytes),
    verifyThumbnail(path, bytes) {
      if (bytes.equals(Buffer.from("unavailable"))) throw new Error("Asset unavailable over HTTPS");
      assert.deepEqual(assets.get(path), bytes);
    },
  };
  const small = Buffer.from("160px"), large = Buffer.from("400px");
  const refs = await publishCardThumbnails(remote, state, catalogue, { now: 1, generate: async (_, url) =>
    [small, url === original ? large : Buffer.from("unavailable")] });
  assert.deepEqual(Object.keys(refs), [original]);
  assert.match(refs[original], /^https:\/\/voltura\.se\/swim\/staging\/data\/thumbs\/[a-f0-9]{64}$/u);
  const path = refs[original].slice(remote.url.length);
  assert.deepEqual(assets.get(path + "-160.webp"), small);
  assert.deepEqual(assets.get(path + "-400.webp"), large);

  const repeated = await publishCardThumbnails(remote, state, catalogue, { now: 2, generate: async () => assert.fail() });
  assert.deepEqual(repeated, refs);
  const failed = await publishCardThumbnails(remote, state, catalogue, { now: 16 * 86400000, generate: async () => {
    throw new Error("Source unavailable");
  } });
  assert.deepEqual(failed, refs);
});
