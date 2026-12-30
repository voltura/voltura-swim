import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { publishedOutcomes } from "../scripts/research-outcomes.mjs";

async function temporary(t) {
  const path = await mkdtemp("outcome-test-");
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

const photo = { url: "https://pool.test/cover.jpg", publisher: "Municipality", source: "https://pool.test/" };
const venue = (id, amenities = {}, swim = false, cover = false) => ({
  id, sections: [{ id, amenities, pools: [], hours: [{kind: swim ? "swim" : "class"}], photos: cover ? [photo] : [] }]
});
const known = { available: true };
const denied = { available: false };

test("published portfolio compares existing coverage and counts new and removed venues separately", async t => {
  const dir = await temporary(t);
  const a = { release: "r1", catalogue: { market: "fi", facilities: [
    venue("current", { gym: known, sauna: known }), venue("retired", { cafe: known }, true)
  ] }};
  const b = { release: "r2", catalogue: { market: "fi", cardThumbnails: { [photo.url]: "thumb" }, facilities: [
    venue("new", { gym: known }, true), venue("current", { sauna: denied, cafe: denied, classes: known }, true, true)
  ] }};
  const [first] = await publishedOutcomes([a], dir);
  assert.equal(first.from, null);
  assert.equal(first.added, null);
  assert.equal(first.hoursLost, null);
  const [second] = await publishedOutcomes([b], dir);
  assert.deepEqual(second, {
    market: "fi", owner: "Musse", from: "r1", to: "r2", added: 1, removed: 1,
    filtersGained: 2, filtersLost: 1, hoursGained: 1, hoursLost: 0, photosGained: 1, photosLost: 0
  });
  assert.deepEqual(await publishedOutcomes([b], dir), [second]);
  assert.ok(!(await readFile(join(dir, "published-fi.json"), "utf8")).includes(photo.url));
  const [rollback] = await publishedOutcomes([a], dir);
  assert.equal(rollback.hoursLost, 1);
  assert.equal(rollback.filtersLost, 2);
  assert.equal(rollback.photosLost, 1);
});

test("markets have independent histories and broken baselines are never silently overwritten", async t => {
  const dir = await temporary(t);
  const se = { release: "r1", catalogue: { facilities: [] } };
  const no = { release: "r1", catalogue: { market: "no", facilities: [venue("pool", {}, false, true)] } };
  const rows = await publishedOutcomes([se, no], dir);
  assert.deepEqual(rows.map(r => [r.market, r.owner]), [["se", "Isaac"], ["no", "Codex"]]);
  const [next] = await publishedOutcomes([{ ...no, release: "r2" }], dir);
  assert.equal(next.photosGained, 0);
  await writeFile(join(dir, "published-no.json"), "{");
  await assert.rejects(publishedOutcomes([no], dir), SyntaxError);
  assert.equal(await readFile(join(dir, "published-no.json"), "utf8"), "{");
  await assert.rejects(publishedOutcomes([{ ...se, release: null }], dir), /published/u);
});

test("published coverage tracks dated courses and documented pools on the market's calendar", async t => {
  const dir = await temporary(t);
  const f = venue("pool", { classes: { available:true, validTo:"2026-12-30" } });
  f.babysim = { url:"https://pool.test/courses", checkedAt:"2026-12-22T11:00Z", validTo:"2026-12-30" };
  const catalogue = { market:"fi", facilities:[f] };
  await publishedOutcomes([{catalogue,release:"first"}], dir, new Date("2026-12-30T21:59Z"));
  f.sections[0].pools.push({name:"Hopptornsbassängen"});
  const [next] = await publishedOutcomes([{catalogue,release:"second"}], dir, new Date("2026-12-30T22:00Z"));
  assert.equal(next.filtersLost, 2);
  assert.equal(next.filtersGained, 1);
});
