import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import before from "./fixtures/tommolansalmi-before.json" with { type: "json" };
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const vierumaki = "fi-holiday-club-vierumaen-kylpyla";
function prior() {
  const snapshot = structuredClone(seed);
  snapshot.facilities = snapshot.facilities.filter(f => f.id !== vierumaki);
  const venue = snapshot.facilities.find(f => f.id === before.id);
  venue.sections = structuredClone(before.sections);
  return { snapshot, venue };
}

test("Finland adds Vierumaki alongside the reviewed Tommolansalmi split exactly once", () => {
  const { snapshot, venue } = prior();
  assert.equal(addReviewedVenues(snapshot, seed), true);
  validateMarketCatalogue("fi", snapshot, true);
  assert.deepEqual(venue.sections.map(s => s.id), [before.id, "fi-tommolansalmen-sahkorantasauna-mantyharju"]);
  assert.equal(snapshot.facilities.filter(f => f.id === vierumaki).length, 1);
  venue.sections[1].visit.notes.push("newer review");
  assert.equal(addReviewedVenues(snapshot, seed), false);
  assert.equal(venue.sections[1].visit.notes.at(-1), "newer review");
  assert.ok(!seed.facilities.find(f => f.id === before.id).sections[1].visit.notes.includes("newer review"));
});

test("a changed predecessor or replacement still requires a Finnish reseed", () => {
  for (const changeSeed of [false, true]) {
    const { snapshot, venue } = prior();
    const reviewed = structuredClone(seed);
    if (changeSeed) reviewed.facilities.find(f => f.id === before.id).sections[1].website = "https://example.org/";
    else venue.sections[0].visit.notes.push("newer review");
    const saved = structuredClone(snapshot);
    assert.throws(() => addReviewedVenues(snapshot, reviewed), /require a reseed/);
    assert.deepEqual(snapshot, saved);
  }
});
