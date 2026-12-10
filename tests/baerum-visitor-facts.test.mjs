import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

test("Bærum seed facts keep the right basin lengths and do not invent public swim hours", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  const ids = ["no-baerum-idrettspark-svommehall", "no-nadderudhallen"];
  const reviewedSeed = { ...snapshot, facilities: ids.map(id => snapshot.facilities.find(venue => venue.id === id)) };
  const old = structuredClone(reviewedSeed);
  for (const venue of old.facilities) {
    const section = venue.sections[0];
    section.pools = [];
    delete section.poolCount;
    delete section.sources.poolMeasurements;
    delete section.sources.visit;
    section.visit.notes = [];
  }
  const result = await refreshNordicCatalogue(old, { reviewedSeed, canStartSource: () => false, report: () => {} });
  const [bip, nadderud] = result.facilities.map(venue => venue.sections[0]);
  assert.deepEqual(bip.pools.map(pool => pool.length), [50, 12.5]);
  assert.deepEqual(bip.pools[1].temperature, [32, 34]);
  assert.equal(bip.amenities.accessible.available, true);
  assert.equal(bip.poolCount, 2);
  assert.deepEqual(nadderud.pools.map(pool => pool.length), [25, undefined, undefined]);
  assert.deepEqual(nadderud.pools[1].temperature, [32, 32]);
  assert.equal(nadderud.amenities.relaxArea.available, true);
  assert.ok(nadderud.visit.notes.some(note => note.includes("ikke på et basseng")));
  assert.ok(result.facilities.every(({ sections }) => !sections[0].hours.length && !sections[0].reservationOnly));
});
