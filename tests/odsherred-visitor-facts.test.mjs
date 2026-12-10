import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

test("Odsherred verified visitor facts reach a live snapshot without changing access or hours", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const ids = ["dk-asnaes-svoemmehal", "dk-nykoebing-sjaelland-svoemmehal", "dk-vig-svoemmehal"];
  const reviewedSeed = { ...snapshot, facilities: ids.map(id => snapshot.facilities.find(venue => venue.id === id)) };
  const old = structuredClone(reviewedSeed);
  const oldSource = source => ({ ...source, checkedAt: "2026-12-07T18:34:10.000Z" });
  for (const venue of old.facilities) {
    const section = venue.sections[0];
    section.sources.poolMeasurements = oldSource(section.sources.poolMeasurements);
    delete section.sources.visit;
    section.visit.notes = ["Existing visit detail."];
    section.pools = [section.pools[0]];
    delete section.pools[0].temperature;
    delete section.pools[0].temperatureSource;
    for (const name of ["sauna", "divingTower", "accessible"]) section.amenities[name] = { available: null };
  }
  const refreshed = await refreshNordicCatalogue(old, { reviewedSeed, canStartSource: () => false, report: () => {} });
  const expected = [[undefined, 1], [[32, 33], 2], [[31, 32], 2]];
  refreshed.facilities.forEach((venue, i) => {
    const section = venue.sections[0];
    const prior = old.facilities[i].sections[0];
    assert.deepEqual(section.hours, prior.hours);
    assert.deepEqual(section.exceptions, prior.exceptions);
    assert.equal(section.reservationOnly, prior.reservationOnly);
    assert.deepEqual(section.pools[0].temperature, [27, 28]);
    assert.deepEqual(section.pools[0].lanesSource, prior.pools[0].lanesSource);
    assert.deepEqual(section.pools[1]?.temperature, expected[i][0]);
    assert.equal(section.pools.length, expected[i][1]);
    assert.ok(section.pools.every(pool => pool.length !== 50));
    assert.ok(section.visit.notes.includes("Existing visit detail."));
    for (const name of ["sauna", "divingTower", "accessible"]) {
      assert.equal(section.amenities[name].available, true);
      assert.equal(section.amenities[name].source.url, section.website);
    }
  });
  assert.equal(refreshed.facilities[2].sections[0].hours.length, 0);
});
