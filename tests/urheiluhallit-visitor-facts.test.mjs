import test from "node:test";
import assert from "node:assert/strict";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const counts = {
  "fi-urheiluhallit-kallio": 4,
  "fi-kontulan-uimahalli": 4,
  "fi-malmin-uimahalli": 6,
  "fi-makelanrinteen-uintikeskus": 6,
  "fi-toolon-uimahalli": 6,
};
const now = new Date("2026-12-11T08:00:00Z");
const collect = (snapshot, reviewedSeed) => refreshNordicCatalogue(snapshot, { now, reviewedSeed,
  canStartSource: () => false, fetchImpl: async () => assert.fail("Visitor facts must not fetch hours"),
  report() {},
});

test("Urheiluhallit visitor facts carry forward without changing publisher schedules or planner pool identities", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const reviewed = { ...catalogue, facilities: catalogue.facilities.filter(({ id }) => Object.hasOwn(counts, id)) };
  assert.equal(reviewed.facilities.length, 5);
  const prior = structuredClone(reviewed);
  applyReviewedPhotos(prior.facilities); // Published snapshots already have reviewed gallery additions.
  for (const { sections: [s] } of prior.facilities) {
    delete s.poolCount;
    delete s.sources.poolMeasurements;
    delete s.sources.visit;
    s.visit.notes = ["Previous visitor note."];
    s.hours = [{ label: "Existing swim programme", kind: "swim", facilityOnly: true, notes: [],
      week: Array(7).fill([{ start: 720, end: 840 }]), source: { url: s.website, checkedAt: now.toISOString() } }];
    s.sources.hours = s.hours[0].source;
  }
  const old = id => prior.facilities.find(f => f.id === id).sections[0];
  const kallio = old("fi-urheiluhallit-kallio");
  kallio.pools[1].temperature = [28, 28];
  delete kallio.amenities.divingTower;
  delete kallio.amenities.accessible;
  const toolo = old("fi-toolon-uimahalli");
  delete toolo.pools[0].lanes;
  delete toolo.amenities.cafe;
  const refreshed = await collect(prior, reviewed);
  const identity = pools => pools.map(({ name, length, swimLength, kind }) => ({ name, length, swimLength, kind }));
  const result = id => refreshed.facilities.find(f => f.id === id).sections[0];
  for (const { id, sections: [s] } of refreshed.facilities) {
    const before = old(id);
    assert.equal(s.poolCount, counts[id]);
    assert.deepEqual(identity(s.pools), identity(before.pools));
    for (const key of ["hours", "exceptions", "holidays", "schedules", "booking", "photos"]) {
      assert.deepEqual(s[key], before[key], `${id} ${key}`);
    }
    assert.deepEqual(s.sources.hours, before.sources.hours);
    assert.equal(s.spaSource, before.spaSource);
    for (const key of ["hotTub", "babysim", "relaxArea"]) assert.deepEqual(s.amenities[key], before.amenities[key]);
    assert.ok(s.visit.notes.includes("Previous visitor note."));
    assert.ok(s.visit.notes.some(note => /kertalipun.*ilman rekisteröitymistä. Verkkokaupasta ostamiseen tarvitaan asiakastili.$/u.test(note)));
  }
  assert.deepEqual(result("fi-urheiluhallit-kallio").pools[1].temperature, [30, 30]);
  assert.equal(result("fi-urheiluhallit-kallio").amenities.divingTower.available, false);
  assert.equal(result("fi-urheiluhallit-kallio").amenities.divingTower.source.url, "https://www.urheiluhallit.fi/hallit/kallio/");
  assert.ok(result("fi-urheiluhallit-kallio").visit.notes.some(note => /vain koululaisuinneissa/u.test(note)));
  assert.equal(result("fi-makelanrinteen-uintikeskus").amenities.divingTower.available, true);
  assert.ok(result("fi-makelanrinteen-uintikeskus").visit.notes.some(note => /Yleisön hyppytorni avataan tasatunnein/u.test(note)));
  assert.equal(result("fi-toolon-uimahalli").pools[0].lanes, 3);
  assert.equal(result("fi-toolon-uimahalli").amenities.cafe.available, true);
  assert.ok(result("fi-makelanrinteen-uintikeskus").visit.notes.some(note => /samaan pääaltaaseen/u.test(note)));
  assert.ok(result("fi-makelanrinteen-uintikeskus").visit.notes.some(note => /Terapia-altaassa on allashissi/u.test(note)));

  toolo.pools[0].lanes = 4;
  toolo.sources.poolMeasurements = { url: toolo.website, checkedAt: now.toISOString() };
  const newer = (await collect(prior, reviewed)).facilities.find(f => f.id === "fi-toolon-uimahalli").sections[0];
  assert.equal(newer.pools[0].lanes, 4, "older review cannot replace newer pool measurements");
});
