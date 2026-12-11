import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const ids = ["is-nautholsvik", "is-sundlaug-stykkisholms", "is-sundlaug-vestmannaeyja"];
const get = (snapshot, id) => snapshot.facilities.find(venue => venue.id === id).sections[0];
const deleteMetadata = section => {
  const { visit: _visit, amenities: _amenities, sources, ...rest } = section;
  const { visit: _visitSource, ...otherSources } = sources;
  return { ...rest, sources: otherSources };
};
async function readCohort() {
  const full = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  validateMarketCatalogue("is", full, true);
  return { ...full, facilities: full.facilities.filter(venue => ids.includes(venue.id)) };
}

test("Iceland visitor metadata is scoped and leaves last-known programmes and venue identity unchanged", async () => {
  const seed = await readCohort();
  const prior = structuredClone(seed);
  applyReviewedPhotos(prior.facilities); // A published prior already contains its reviewed gallery layer.
  const old = { url: "https://reykjavik.is/ylstrondin", checkedAt: "2026-12-08T00:00:00Z" };
  for (const id of ids) {
    const section = get(prior, id);
    section.visit = { notes: ["Keep this separately verified visitor detail."], links: [] };
    section.sources.visit = old;
  }
  const oldBeach = get(prior, ids[0]);
  oldBeach.visit.notes.push("Public day access: adults 1,500 kr, children 0–9 free with a guardian (retired rate).");
  const oldStyk = get(prior, ids[1]);
  oldStyk.amenities.sauna = { available: null, source: old };
  delete oldStyk.amenities.babysim;
  const checked = new Date(Math.max(...ids.map(id => Date.parse(get(seed, id).sources.visit.checkedAt))));

  const next = await refreshNordicCatalogue(prior, {
    reviewedSeed: seed, now: checked, report: () => {}, fetchImpl: async () => new Response(null, { status: 404 }),
  });
  assert.equal(next.facilities.length, 3);
  for (const id of ids) {
    const section = get(next, id);
    assert.deepEqual(deleteMetadata(section), deleteMetadata(get(prior, id)), id);
    assert.ok(section.visit.notes.includes("Keep this separately verified visitor detail."));
  }
  const beach = get(next, ids[0]);
  assert.ok(beach.visit.notes.some(note => /2,100 ISK from 8 December 2026/u.test(note)));
  assert.ok(!beach.visit.notes.some(note => /1,500/u.test(note)));
  assert.ok(beach.visit.notes.some(note => /steam room is not wheelchair accessible/u.test(note)));
  assert.ok(beach.visit.notes.some(note => /30–36°C in summer only/u.test(note)));
  assert.equal(beach.amenities.sauna.available, null);
  assert.equal(beach.amenities.accessible.available, null, "whole bathing access is not confirmed");
  assert.notEqual(beach.reservationOnly, true);
  const styk = get(next, ids[1]);
  assert.equal(styk.amenities.sauna.available, true);
  assert.equal(styk.amenities.babysim.available, true);
  assert.equal(styk.amenities.gym.available, null, "swim ticket does not prove gym access");
  const vest = get(next, ids[2]);
  assert.ok(vest.visit.notes.some(note => /1,200 ISK/u.test(note)));
  assert.ok(vest.visit.notes.some(note => /companion aged at least 15/u.test(note)));
  assert.equal(vest.amenities.gym.available, null);
  assert.equal(vest.amenities.sauna.available, null);
  assert.equal(vest.pools[0].length, undefined, "archival dimensions not promoted to current");
});

test("future-reviewed Nauthólsvík admission does not remove a price from current data", async () => {
  const seed = await readCohort();
  const prior = structuredClone(seed);
  const beach = get(prior, ids[0]);
  beach.visit.notes = ["Public day access: adults 1,500 kr, children 0–9 free with a guardian (old rate)."];
  beach.sources.visit = { url: "https://reykjavik.is/ylstrondin", checkedAt: "2026-12-08T00:00:00Z" };
  const next = await refreshNordicCatalogue(prior, {
    reviewedSeed: seed, now: new Date("2026-12-11T09:47:38.022Z"), report: () => {},
    fetchImpl: async () => new Response(null, { status: 404 }),
  });
  assert.deepEqual(get(next, ids[0]).visit, beach.visit);
});
