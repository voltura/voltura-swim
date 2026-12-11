import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["no-remmen-svommehall", "no-sarpsborg-svommehall"];
const initial = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const reviewedSeed = { ...initial, facilities: initial.facilities.filter(f => ids.includes(f.id)) };
const at = new Date("2026-12-11T03:00:00Z");
const get = (snapshot, i) => snapshot.facilities.find(f => f.id === ids[i]).sections[0];
function previous() {
  const snapshot = structuredClone(reviewedSeed);
  for (const i of ids.keys()) {
    const s = get(snapshot, i);
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.poolCount;
    s.pools = [];
    s.visit.notes = ["Existing visit note."];
    s.amenities.sauna = { available: null };
    s.hours = [{ label: "Existing swim", kind: "swim", facilityOnly: true,
      source: { url: s.website, checkedAt: at.toISOString() }, notes: [],
      week: Array(7).fill([{ start: 600, end: 1000 }]) }];
    s.sources.hours = s.hours[0].source;
  }
  return snapshot;
}
const run = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now: at, canStartSource: () => false,
  download: async () => assert.fail("Reviewed facts must not fetch hours"),
  fetchImpl: async () => assert.fail("Reviewed facts must not fetch hours"), report() {} });

test("reviewed Remmen and Sarpsborg visitor facts apply without promising lane access or changing hours", async () => {
  const before = previous();
  const after = await run(before);
  for (const i of ids.keys()) {
    const old = get(before,i), latest = get(after,i);
    assert.deepEqual(latest.sources.hours, old.sources.hours);
    for (const name of ["hours", "exceptions", "holidays", "schedules", "booking", "photos", "admission", "contact"]) {
      assert.deepEqual(latest[name], old[name], name);
    }
    assert.ok(latest.visit.notes.includes("Existing visit note."));
    assert.ok(latest.pools.every(pool => !Object.hasOwn(pool, "lanes")));
  }
  const remmen = get(after,0), sarp = get(after,1);
  assert.deepEqual(remmen.pools.map(pool=>pool.length), [25]);
  assert.match(remmen.visit.notes.join(" "), /ca\. 28 °C.*delvis tilrettelagt/u);
  assert.equal(remmen.amenities.sauna.available, null);
  assert.equal(sarp.poolCount, 3);
  assert.deepEqual(sarp.pools.map(pool=>pool.length), [25,9,4]);
  assert.ok(sarp.pools.every(pool=>pool.temperature[0]===27 && pool.temperatureSource.url===sarp.website));
  assert.equal(sarp.amenities.sauna.available, true);
  assert.match(sarp.visit.notes.join(" "), /oppgir ikke hvilket basseng.*Barn under 12.*Priser i 2026/u);
  assert.ok(sarp.visit.links.some(x=>x.url.endsWith(".pdf#page=14")));
  assert.deepEqual((await run(after)).facilities, after.facilities);
});

test("newer pool, visitor and sauna evidence survives a reviewed-facts replay", async () => {
  const prior = previous();
  const s = get(prior, 1);
  const proof = { url: s.website, checkedAt: at.toISOString() };
  s.sources.visit = proof;
  s.sources.poolMeasurements = proof;
  s.amenities.sauna = { available: false, source: proof };
  const later = get(await run(prior), 1);
  for (const key of ["visit", "pools", "amenities"]) assert.deepEqual(later[key], s[key]);
});
