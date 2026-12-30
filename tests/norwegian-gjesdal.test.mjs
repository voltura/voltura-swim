import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { availability } from "../src/availability.ts";

const ids = ["no-algard-svommehall", "no-oltedal-svommehall"];
const reviewed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
validateMarketCatalogue("no", reviewed, true);
const seed = { ...reviewed, facilities: ids.map(id => reviewed.facilities.find(facility => facility.id === id)) };
applyReviewedPhotos(seed.facilities);
const now = new Date("2026-12-10T22:00:00Z");
const fixture = '<main><p>Kommunen opplyser at vi ikke kan tilby videre sv&oslash;mmeaktivitet i &Aring;lg&aring;rd Sv&oslash;mmehall i 2026.</p></main>';
const readAt = (facility, date) => availability(facility, now, true, undefined, { date, minute: 1080 }).kind;

test("Gjesdal refresh confirms the bounded Ålgård closure without guessing Oltedal hours", async () => {
  const snapshot = structuredClone(seed);
  const old = snapshot.facilities[0].sections[0];
  old.closure = { from: "2026-04-13", url: "https://example.com/previous", text: "Stengt" };
  delete old.sources.status;
  const oltedal = snapshot.facilities[1].sections[0];
  delete oltedal.sources.visit;
  delete oltedal.sources.poolMeasurements;
  oltedal.pools = [{ name: "Svømmebasseng" }];
  oltedal.visit = { notes: [], links: [] };
  const expectedSource = seed.facilities[0].sections[0].sources.status.url;
  const urls = [];
  const { facilities: [closed, unconfirmed] } = await refreshNordicCatalogue(snapshot, { now, reviewedSeed: seed,
    fetchImpl: async url => { urls.push(url); return new Response(fixture); } });
  assert.deepEqual(urls, [expectedSource]);
  assert.equal(closed.sections[0].sources.status.checkedAt, now.toISOString());
  assert.equal(readAt(closed, "2026-12-31"), "closed");
  assert.equal(readAt(closed, "2027-01-01"), "unconfirmed");
  assert.equal(readAt(unconfirmed, "2026-12-15"), "unconfirmed");
  assert.equal(unconfirmed.sections[0].sources.hours.checkedAt, "");
  assert.equal(unconfirmed.sections[0].pools[0].temperature[0], 28);
  assert.match(unconfirmed.sections[0].visit.links[1].url, /ca792295/);
});

test("Gjesdal refresh retains the last valid closure without refreshing timestamps on changed markup", async () => {
  const result = await refreshNordicCatalogue(seed, { now, report: () => {},
    fetchImpl: async () => new Response("<main><p>Ingen tidsplan</p></main>") });
  assert.deepEqual(result.facilities, seed.facilities);
});

test("Ålgård's expired municipal edition is not fetched or used as a 2027 closure", async () => {
  const next = new Date("2027-01-01T10:00:00Z");
  const urls = [];
  const result = await refreshNordicCatalogue(seed, { now: next, report() {},
    fetchImpl: async url => { urls.push(url); return new Response(fixture); } });
  assert.deepEqual(urls, ["https://www.gjesdal.kommune.no/aktuelt/status-algard-svommehall.534530.aspx"]);
  assert.deepEqual(result.facilities[0].sections[0].sources.status, seed.facilities[0].sections[0].sources.status);
  assert.equal(availability(result.facilities[0], next, true).kind, "unconfirmed");
});
