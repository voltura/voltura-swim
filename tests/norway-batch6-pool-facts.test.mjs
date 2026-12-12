import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian sixth review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["the-well", "langhusbadet", "manglerud-bad", "stovner-bad", "vestkantbadet", "toyenbadet"];
  for (const slug of slugs) {
    const s = section(slug, prior);
    s.pools = [];
    s.visit.notes = ["Existing visitor note"];
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.admission;
  }
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-12T13:00:00Z"), true);
  validateMarketCatalogue("no", prior, true);
  for (const slug of slugs) {
    const active = section(slug, prior);
    const seed = section(slug);
    assert.deepEqual(active.pools, seed.pools);
    assert.deepEqual(active.admission, seed.admission);
    assert.ok(active.visit.notes.includes("Existing visitor note"));
    assert.deepEqual(active.sources.hours, seed.sources.hours);
  }
  const first = structuredClone(prior);
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-14T12:00:00Z"), false);
  assert.deepEqual(prior, first);
});

test("Langhus accepts the municipal short URL only for the verified destination", () => {
  const prior = structuredClone(catalogue);
  const target = section("langhusbadet", prior);
  const source = section("langhusbadet");
  target.website = "https://www.nordrefollo.kommune.no/langhusbad";
  delete target.admission;
  for (const [field, value] of [["website", target.website + "-other"], ["address", "Other"]]) {
    const other = structuredClone(prior);
    section("langhusbadet", other)[field] = value;
    applyReviewedSections(other, catalogue, "2026-12-12T13:00:00Z");
    assert.equal(section("langhusbadet", other).admission, undefined);
  }
  applyReviewedSections(prior, catalogue, "2026-12-12T13:00:00Z");
  assert.deepEqual(target.admission, source.admission);
  assert.equal(target.website, "https://www.nordrefollo.kommune.no/langhusbad");
});

test("Norwegian operator rates remain scoped to the season, municipality and specific venue", () => {
  const fee = slug => section(slug).admission[0];
  assert.match(fee("krakstad-svommehall").prices[0], /60 kr.*40 kr/u);
  assert.match(fee("krakstad-svommehall").url, /2026---vaar-2027/u);
  assert.match(fee("furuset-bad").terms.join(" "), /Mova Furuset/u);
  assert.doesNotMatch(fee("holmlia-bad").terms.join(" "), /Mova/u);
  assert.match(fee("lambertseter-bad").prices[0], /155 kr/u);
  assert.equal(fee("rorvikhallen").url, section("rorvikhallen").sources.location.url);
});

test("Oslo and Follo distinguish min, approximate, seasonal and conflicting basin readings", () => {
  const [big, small] = section("sofiemyrhallen").pools;
  assert.equal(big.temperature, undefined);
  assert.equal(small.temperatureMinimum, 32);
  assert.equal(section("langhusbadet").pools[0].temperature, 28);
  assert.equal(section("lambertseter-bad").pools[0].temperatureApproximate, 28);
  assert.equal(section("the-well").pools.find(p => p.name === "Outdoor Pool").temperature, undefined);
  assert.deepEqual(section("toyenbadet").pools.find(p => p.name === "Opplæringsbasseng").temperature, [32, 34]);
  assert.equal(section("stovner-bad").pools.find(p => p.name === "Kaldkulp").temperature, 12);
});
