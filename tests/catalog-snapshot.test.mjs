import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { assertOpeningHoursCoverage, isCatalogSnapshot, newerCompatibleSnapshot, openingHoursChecked } from "../scripts/catalog-snapshot.mjs";
import { applyReviewedAbsences, applyReviewedSpas, facilityAmenity } from "../src/model.ts";
import reviewedSpas from "../data/reviewed-spas.json" with { type: "json" };

const checkedIn = JSON.parse(readFileSync(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));

test("spa classifications cover the reviewed sections in both legacy and checked-in snapshots", () => {
  const sections = checkedIn.facilities.flatMap(facility => facility.sections);
  const sources = entries => Object.fromEntries(entries.filter(section => section.spaSource).map(section =>
    [section.id, { url: section.spaSource, ...(section.spaName && { name: section.spaName }) }]));
  // The checked-in older snapshot conserves historical classifications.
  // Sele is a new distinct registered product, not the existing Pool & Relax.
  const currentExisting={...reviewedSpas};
  assert.deepEqual(currentExisting["hotell-lappland-sele-spa-club"],{url:"https://www.hotelllappland.se/spa",name:"Sele Spa Club"});
  assert.equal(currentExisting["hotell-lappland-pool-relax"],undefined);
  assert.ok(!sections.some(section=>section.id==="hotell-lappland-sele-spa-club"));
  delete currentExisting["hotell-lappland-sele-spa-club"];
  // The newer Bohusgården guest-only spa is likewise a new catalogue section.
  assert.deepEqual(currentExisting["bohusgarden-spa"],{url:"https://bohusgarden.se/sv/spa",name:"Bohusgården Spa"});
  assert.ok(!sections.some(section=>section.id==="bohusgarden-spa"||section.id==="bohusgarden-poolomrade"));
  delete currentExisting["bohusgarden-spa"];
  assert.deepEqual(sources(sections),{...currentExisting,"hotell-lappland-pool-relax":{url:"https://www.hotelllappland.se/spa",name:"Sele Spa Club"}});
  const legacy = structuredClone(checkedIn);
  for (const section of legacy.facilities.flatMap(facility => facility.sections)) {
    delete section.spaSource;
    delete section.spaName;
  }
  assert.equal(isCatalogSnapshot(legacy), true);
  applyReviewedSpas(legacy.facilities);
  assert.deepEqual(sources(legacy.facilities.flatMap(facility => facility.sections)),currentExisting);
  const tanumstrand = legacy.facilities.find(facility => facility.id === "stora-bla-tanumstrand");
  assert.deepEqual(tanumstrand.sections.filter(section => section.spaSource).map(section => section.id), ["tanumstrand-spa-horisont"]);
  const stillery = legacy.facilities.find(facility => facility.id === "harnosands-simhall");
  assert.equal(stillery.sections[0].spaName, "Stillery Relax & Poolclub");
});

test("a widespread refresh outage is caught before replacing the snapshot", () => {
  const baseline = openingHoursChecked(checkedIn.facilities, checkedIn.generatedAt);
  assert.ok(baseline >= 500);
  assert.throws(() => assertOpeningHoursCoverage(334, 460, checkedIn), /snapshot was not written/u);
  assert.doesNotThrow(() => assertOpeningHoursCoverage(559, 55, checkedIn));
  assert.doesNotThrow(() => assertOpeningHoursCoverage(334, 0, checkedIn));
});

test("recovery requires a newer catalogue with the same facility and source inventory", () => {
  const published = structuredClone(checkedIn);
  published.generatedAt = new Date(Date.parse(checkedIn.generatedAt) + 60_000).toISOString();
  published.facilities.reverse();
  const section = published.facilities[0].sections[0];
  section.sources.hours.checkedAt = published.generatedAt;
  assert.equal(newerCompatibleSnapshot(checkedIn, published), true);
  assert.equal(newerCompatibleSnapshot(checkedIn, checkedIn), false);
  const hoursSource = section.sources.hours.url;
  section.sources.hours.url = "https://example.com/other-hours";
  assert.equal(newerCompatibleSnapshot(checkedIn, published), false);
  section.sources.hours.url = hoursSource;
  const sources = section.sources;
  section.sources = { ...sources, status: { url: "https://example.com/other-status", checkedAt: published.generatedAt } };
  assert.equal(newerCompatibleSnapshot(checkedIn, published), false);
  section.sources = sources;
  const pools = section.pools;
  section.pools = [...pools, { name: "Older pool description" }];
  assert.equal(newerCompatibleSnapshot(checkedIn, published), false);
  section.pools = pools;
  published.facilities.pop();
  assert.equal(newerCompatibleSnapshot(checkedIn, published), false);
});

test("snapshots with duplicate facilities or missing section data are rejected", () => {
  assert.equal(isCatalogSnapshot(checkedIn), true);
  const invalid = structuredClone(checkedIn);
  const section = invalid.facilities[0].sections[0];
  section.visit = { notes: ["Legacy venue note"] };
  assert.equal(isCatalogSnapshot(invalid), true);
  const hours = section.hours;
  delete section.hours;
  assert.equal(isCatalogSnapshot(invalid), false);
  section.hours = hours;
  const exceptions = section.exceptions;
  section.exceptions = [null];
  assert.equal(isCatalogSnapshot(invalid), false);
  section.exceptions = [{ from: "2026-12-01", to: "2026-12-01", cap: "unknown" }];
  assert.equal(isCatalogSnapshot(invalid), false);
  section.exceptions = exceptions;
  const other = invalid.facilities[1].sections[0];
  const otherId = other.id;
  other.id = section.id;
  assert.equal(isCatalogSnapshot(invalid), false);
  other.id = otherId;
  invalid.facilities[1].id = invalid.facilities[0].id;
  assert.equal(isCatalogSnapshot(invalid), false);
});

test("the firsthand hot tub correction applies only to Saltsjöqvarn, including cached data", () => {
  const facility = structuredClone(checkedIn.facilities.find(item => item.id === "vana-spa-saltsjoqvarn"));
  const other = structuredClone(facility);
  other.sections[0].id = "other-spa";
  const sauna = structuredClone(facility.sections[0].amenities.sauna);
  for (const available of [null, true]) {
    facility.sections[0].amenities.hotTub = { available, count: 1 };
    applyReviewedAbsences([facility, other]);
    assert.deepEqual(facilityAmenity(facility, "hotTub"), { available: false });
    assert.deepEqual(facility.sections[0].amenities.sauna, sauna);
    assert.deepEqual(facilityAmenity(other, "hotTub"), { available: null });
  }
});

test("the reviewed Saltsjöqvarn pool correction survives stale snapshots and stays venue-scoped", () => {
  const facility = structuredClone(checkedIn.facilities.find(item => item.id === "vana-spa-saltsjoqvarn"));
  const [section] = facility.sections;
  const remaining = section.pools.filter(pool => pool.name !== "Kallbad");
  assert.ok(remaining.some(pool => pool.name === "Inomhuspool"));
  section.pools = [...remaining, { name: "Kallbad", kind: "leisure" }];
  const other = structuredClone(facility);
  other.sections[0].id = "other-spa";
  const before = structuredClone(other);
  for (let i = 0; i < 2; i++) {
    applyReviewedAbsences([facility, other]);
    assert.deepEqual(section.pools, remaining);
    assert.deepEqual(other, before);
    assert.deepEqual(facilityAmenity(facility, "hotTub"), { available: false });
  }
});

test("an optional course end is a real calendar date and survives snapshot validation", () => {
  const catalogue = structuredClone(checkedIn);
  const s = catalogue.facilities[0].sections[0];
  s.amenities.classes = {available:true, validTo:"2027-03-03", source:s.sources.hours};
  assert.equal(isCatalogSnapshot(catalogue),true);
  assert.equal(s.amenities.classes.validTo,"2027-03-03");
  s.amenities.classes.validTo = "2027-02-29";
  assert.equal(isCatalogSnapshot(catalogue),false);
});

test("course guidance must be brief and attached to a confirmed source", () => {
  const catalogue = structuredClone(checkedIn);
  const section = catalogue.facilities[0].sections[0];
  const entry = { available: true, source: section.sources.hours, guidance: "Follow the exercise video in the pool" };
  section.amenities.classes = entry;
  assert.equal(isCatalogSnapshot(catalogue), true);
  for (const change of [{ available: false }, { source: undefined }, { guidance: [] }, { guidance: " " }, { guidance: "X".repeat(501) }]) {
    section.amenities.classes = { ...entry, ...change };
    assert.equal(isCatalogSnapshot(catalogue), false);
  }
});

test("visitor guidance can explain a confirmed restriction but cannot qualify an unknown or undated amenity", () => {
  const catalogue = structuredClone(checkedIn);
  const section = catalogue.facilities[0].sections[0];
  const source = section.sources.hours;
  const entry = { available: false, source, guidance: "This spa is reserved for adults." };
  section.amenities.babysim = entry;
  assert.equal(isCatalogSnapshot(catalogue), true);
  section.amenities.babysim = { ...entry, available: true, guidance: "Reserve an infant session before arrival." };
  assert.equal(isCatalogSnapshot(catalogue), true);
  for (const change of [{ source: undefined }, { source: { ...source, checkedAt: "" } }, { available: null },
    { guidance: "X".repeat(501) }, { guidance: " " }]) {
    section.amenities.babysim = { ...entry, ...change };
    assert.equal(isCatalogSnapshot(catalogue), false);
  }
});
