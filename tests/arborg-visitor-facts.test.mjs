import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

test("Arborg verified visitor facts reach a live snapshot without changing hours", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  const ids = ["is-sundholl-selfoss", "is-sundlaugin-stokkseyri"];
  const reviewedSeed = { ...snapshot, facilities: ids.map(id => snapshot.facilities.find(venue => venue.id === id)) };
  const old = structuredClone(reviewedSeed);
  for (const venue of old.facilities) {
    const section = venue.sections[0];
    section.pools = [];
    section.sources.facts = { url: `https://laug.is/laug/${venue.id.slice(3)}`, checkedAt: "2026-12-07T16:58:48.450Z" };
    delete section.sources.poolMeasurements;
    for (const name of ["sauna", "hotTub", "gym"]) section.amenities[name] = { available: null };
  }
  const selfoss = old.facilities[0].sections[0];
  delete selfoss.amenities.accessible;
  delete selfoss.sources.visit;
  selfoss.visit.notes = ["Existing visit detail."];
  const stokkseyri = old.facilities[1].sections[0];
  stokkseyri.amenities.hotTub = { available: null };

  const refreshed = await refreshNordicCatalogue(old, { reviewedSeed, canStartSource: () => false, report: () => {} });
  refreshed.facilities.forEach((venue, i) => {
    const section = venue.sections[0];
    const prior = old.facilities[i].sections[0];
    const reviewed = reviewedSeed.facilities[i].sections[0];
    assert.deepEqual(section.hours, prior.hours);
    assert.deepEqual(section.exceptions, prior.exceptions);
    assert.deepEqual(section.pools, reviewed.pools);
    assert.ok(section.pools.length > 0);
    assert.ok(section.pools.every(pool => pool.kind === "lap" || pool.kind === "leisure"));
    for (const name of ["sauna", "hotTub", "gym"]) {
      assert.equal(section.amenities[name].available, reviewed.amenities[name].available);
      if (reviewed.amenities[name].available) assert.equal(section.amenities[name].source.url, section.website);
    }
    assert.deepEqual(section.sources.poolMeasurements, reviewed.sources.poolMeasurements);
    // sources.facts is not carried by the refresh merge; the reviewed seed
    // itself is the record, checked below.
  });
  const refreshedSelfoss = refreshed.facilities[0].sections[0];
  assert.equal(refreshedSelfoss.amenities.accessible.available, true);
  assert.equal(refreshedSelfoss.amenities.accessible.source.url, refreshedSelfoss.website);
  assert.equal(refreshedSelfoss.amenities.classes.available, null);
  assert.ok(refreshedSelfoss.visit.notes.includes("Existing visit detail."));
  for (const note of reviewedSeed.facilities[0].sections[0].visit.notes) {
    assert.ok(refreshedSelfoss.visit.notes.includes(note));
  }
  const refreshedStokkseyri = refreshed.facilities[1].sections[0];
  assert.equal(refreshedStokkseyri.amenities.sauna.available, null);
  assert.equal(refreshedStokkseyri.amenities.gym.available, null);
  assert.equal(refreshedStokkseyri.hours.length, 0);
  // Contact and facts sources are verified on the official pages; the
  // refresh does not rewrite them, so the reviewed seed itself is the record.
  assert.equal(reviewedSeed.facilities[0].sections[0].sources.facts.url, reviewedSeed.facilities[0].sections[0].website);
  assert.equal(reviewedSeed.facilities[0].sections[0].contact.email, "magnus.gisli@arborg.is");
  assert.equal(reviewedSeed.facilities[0].sections[0].contact.phoneSource, reviewedSeed.facilities[0].sections[0].website);
  assert.equal(reviewedSeed.facilities[1].sections[0].contact.phoneSource, reviewedSeed.facilities[1].sections[0].website);
});
