import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { aarsId, isAarsSuccessor } from "../scripts/aars-successor.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-11T16:22:00Z");
const readSeed = async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(venue => [aarsId, "dk-himmerland"].includes(venue.id));
  delete seed.cardThumbnails;
  return seed;
};
const aars = seed => seed.facilities.find(venue => venue.id === aarsId);
const legacyName = "Aars Svømmehal og Friluftsbad";
const legacyUrl = "https://vesthimmerland.dk/oplev-vesthimmerland/svoemmehaller-og-friluftsbade";
const legacyVersion = seed => {
  const result = structuredClone(seed);
  const facility = aars(result);
  facility.name = legacyName;
  delete facility.aliases;
  Object.assign(facility.sections[0], {
    name: legacyName, environment: "mixed", address: "Himmerlandsgade 25, 9600 Aars", location: [56.8018241, 9.525758], website: legacyUrl,
    hours: [], exceptions: [], pools: [{ name: "Retired pool", kind: "lap", length: 25 }],
    sources: { hours: { url: legacyUrl, checkedAt: "" }, facts: { url: legacyUrl, checkedAt: "2026-12-07T15:38:04.198Z" } }, visit: { notes: ["Legacy site"], links: [] },
  });
  return result;
};
const sync = (snapshot, reviewedSeed, at = now) => refreshNordicCatalogue(snapshot, { now: at, reviewedSeed,
  canStartSource: () => false, report: () => {} });

test("Aars successor migration keeps compatibility keys and does not carry facts across the old site", async () => {
  const seed = await readSeed();
  const legacy = legacyVersion(seed);
  const updated = await sync(legacy, seed);
  const facility = aars(updated);
  assert.equal(isAarsSuccessor(facility), true);
  assert.equal(facility.id, aars(legacy).id);
  assert.equal(facility.sections[0].id, aars(legacy).sections[0].id);
  assert.deepEqual(facility.aliases, ["Aars Svømmehal"]);
  assert.deepEqual(facility.sections[0].location, [56.797434399616, 9.4910824011539]);
  assert.deepEqual(facility.sections[0].photos, aars(legacy).sections[0].photos);
  assert.deepEqual(facility, aars(seed));
  assert.deepEqual(updated.facilities.find(venue => venue.id === "dk-himmerland"),
    legacy.facilities.find(venue => venue.id === "dk-himmerland"));
  assert.equal(updated.generatedAt, now.toISOString());
  assert.deepEqual(await sync(updated, seed, new Date("2026-12-11T16:25:00Z")), updated);
});

test("Aars never overlays a reviewed schedule or facts when the vintage or pin is ambiguous", async () => {
  const seed = await readSeed();
  const wrongPin = legacyVersion(seed);
  aars(wrongPin).sections[0].location = [56.8018241, 9.525759];
  assert.deepEqual(await sync(wrongPin, seed), wrongPin);
  const wrongSeed = legacyVersion(seed);
  aars(wrongSeed).sections[0].sources.visit = { url: legacyUrl, checkedAt: now.toISOString() };
  assert.deepEqual(await sync(seed, wrongSeed), seed);
  const mixed = structuredClone(seed);
  aars(mixed).sections[0].location = [56.8018241, 9.525758];
  assert.deepEqual(await sync(mixed, seed), mixed);
});

test("Aars refuses migration when an incumbent photo is not matched to the reviewed successor", async () => {
  const seed = await readSeed();
  const incumbent = legacyVersion(seed);
  const [cover] = aars(incumbent).sections[0].photos;
  aars(incumbent).sections[0].photos.push({ ...cover, cover: false, url: "https://example.com/retired-pool.jpg" });
  assert.deepEqual(await sync(incumbent, seed), incumbent);
});
