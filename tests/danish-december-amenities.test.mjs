import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { danishDecemberPages } from "../scripts/danish-december-amenities.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { refreshNordicFilters } from "../scripts/nordic-filters.mjs";

test("Danish amenity evidence is bound to the registered section, website and market", () => {
  for (const [id, rule] of danishDecemberPages) {
    const facility = structuredClone(catalogue.facilities.find(f => f.id === id));
    const matches = () => amenityPages("dk", facility).filter(p => p.url === rule.url);
    assert.equal(matches().length, 1, id);
    assert.deepEqual(matches()[0].keys, Object.keys(rule.proof));
    assert.deepEqual(amenityPages("no", facility), []);
    const section = facility.sections[0];
    section.id = "dk-other";
    assert.deepEqual(matches(), []);
    section.id = id;
    section.website = "https://example.org/";
    assert.deepEqual(matches(), []);
  }
});

test("Aabybro refresh records visible pool activities without changing earlier answers or hours", async () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-dgi-huset-aabybro"));
  const section = facility.sections[0];
  const url = "https://dgihusetaabybro.dk/dgi-badet/";
  const checkedAt = "2026-12-12T09:00:00.000Z";
  const html = `<title>DGI Badet - DGI Huset Aabybro</title><main>
    <h1>Svøm en tur i DGI Badet</h1>
    <p>I omklædningsrummene er der skabe og saunaer.</p>
    <p>holdaktiviteter; blandt andet vandgymnastik og vandaerobic</p>
    <p hidden>babysvømning (ekstern samarbejdspartner)</p>
  </main>`;
  section.amenities.sauna = { available: false, source: { url, checkedAt: "2026-12-01T10:00:00.000Z" } };
  for (const key of ["classes", "babysim"]) section.amenities[key] = { available: null };
  const expected = structuredClone(facility);
  expected.sections[0].amenities.classes = { available: true, source: { url, checkedAt } };
  const failures = [];
  await refreshNordicFilters({
    candidate: { ...catalogue, facilities: [facility] }, facility, index: 0, checkedAt,
    canStartSource: () => true, danishFailures: failures, onDanishFilterSource: () => {},
    sharedDownload: async source => {
      assert.equal(source, url);
      return html;
    },
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(facility, expected);
  const page = amenityPages("dk", facility).find(p => p.url === url);
  applyAmenityPage(page, section, html, "2026-12-13T09:00:00.000Z");
  assert.deepEqual(facility, expected);
  assert.throws(() => applyAmenityPage(page, section, html.replace("Svøm en tur", "Træn"), checkedAt), /identity/);
});
