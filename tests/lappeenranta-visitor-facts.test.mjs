import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const counts = { "fi-lappeenrannan-uimahalli": 3, "fi-lauritsalan-uimahalli": 2 };
const now = new Date("2026-12-11T08:00:00Z");
const collect = (snapshot, reviewedSeed) => refreshNordicCatalogue(snapshot, { now, reviewedSeed,
  canStartSource: () => false, fetchImpl: async () => assert.fail("Facts-only refresh must not fetch hours"),
  report() {},
});

test("Lappeenranta and Lauritsala replay reviewed accessibility facts without replacing schedules or temperatures", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const reviewed = { ...catalogue, facilities: catalogue.facilities.filter(({ id }) => Object.hasOwn(counts, id)) };
  assert.equal(reviewed.facilities.length, 2);
  const prior = structuredClone(reviewed);
  for (const { sections: [s] } of prior.facilities) {
    delete s.sources.visit;
    s.visit.notes = ["Previous visitor note."];
    s.hours = [{ label: "Existing swim programme", kind: "swim", facilityOnly: true, notes: [],
      week: Array(7).fill([{ start: 720, end: 840 }]), source: { url: s.website, checkedAt: now.toISOString() } }];
    s.sources.hours = s.hours[0].source;
  }
  const refreshed = await collect(prior, reviewed);
  for (const { id, sections: [s] } of refreshed.facilities) {
    const before = prior.facilities.find(f => f.id === id).sections[0];
    assert.equal(s.poolCount, before.poolCount);
    assert.deepEqual(s.sources.poolMeasurements, before.sources.poolMeasurements);
    assert.ok(s.visit.notes.some(note => note.includes(counts[id] === 3 ? "kolme allasta" : "kaksi allasta")));
    for (const key of ["hours", "exceptions", "holidays", "schedules", "booking", "pools", "photos", "amenities"]) {
      assert.deepEqual(s[key], before[key], `${id} ${key}`);
    }
    assert.deepEqual(s.sources.hours, before.sources.hours);
    assert.ok(s.visit.notes.includes("Previous visitor note."));
  }
  const venue = (state, id) => state.facilities.find(f => f.id === id).sections[0];
  const lpr = venue(refreshed, "fi-lappeenrannan-uimahalli");
  const lauritsala = venue(refreshed, "fi-lauritsalan-uimahalli");
  assert.ok(lpr.visit.notes.some(note => /Rata 8 on varattu liikuntarajoitteisille/u.test(note)));
  assert.ok(lpr.visit.notes.some(note => /sauna- ja uintipaketti varataan kahdeksi tunniksi.*kokoustilan voi varata tunneittain/u.test(note)));
  assert.ok(lauritsala.visit.notes.some(note => /radalla 1 on allashissi/u.test(note)));
  assert.ok(lauritsala.visit.notes.some(note => /32 °C ajalla 11\.9\.–31\.12\.2026.*ei vahvista.*2027/u.test(note)));
  assert.ok(lauritsala.visit.links.some(({ url }) => url.endsWith("vuoden-2026-loppuun-saakka")));
  const before = venue(prior, "fi-lauritsalan-uimahalli");
  const intermediate = "2026-12-09T12:00:00Z";
  assert.ok(Date.parse(before.sources.poolMeasurements.checkedAt) < Date.parse(intermediate));
  assert.ok(Date.parse(intermediate) < Date.parse(lauritsala.sources.visit.checkedAt));
  before.sources.poolMeasurements = { url: before.website, checkedAt: intermediate };
  before.pools[1].temperature = [29, 29];
  const newer = venue(await collect(prior, reviewed), "fi-lauritsalan-uimahalli");
  assert.deepEqual(newer.pools[1].temperature, [29, 29]);
  assert.equal(newer.sources.poolMeasurements.checkedAt, intermediate);
  assert.ok(newer.visit.notes.some(note => /32 °C ajalla/u.test(note)));
});
