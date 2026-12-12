import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { norwegianDecemberPages } from "../scripts/norwegian-december-amenities.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const checkedAt = "2026-12-12T09:23:00.000Z";
const venue = id => structuredClone(catalogue.facilities.find(f => f.id === id));

test("each Norwegian proof belongs to its exact public page, even after timetable expiry", async () => {
  const planned = new Map();
  await refreshNordicCatalogue(catalogue, { now: new Date("2027-02-01T10:00:00Z"),
    plan(id, field, adapter, url, keys) {
      if (field === "filters" && adapter === "amenityPage") planned.set(id + url, keys);
    }, report() {} });
  for (const [id, page] of norwegianDecemberPages) {
    const facility = venue(id);
    assert.deepEqual(planned.get(id + page.url), Object.keys(page.proof), id);
    facility.sections[0].website += "other/";
    assert.deepEqual(amenityPages("no", facility), []);
  }
});

test("shared Porsgrunn page cannot import amenities from the sibling pool or from prices", () => {
  const facility = venue("no-kjolnesbadet"), section = facility.sections[0];
  const [page] = amenityPages("no", facility);
  const html = '<title>Svømmehall - Porsgrunn kommune</title><main><h1>Svømmehall</h1>' +
    '<h2>Kjølnesbadet</h2><p hidden>Badstue er åpen.</p><p>Vannaerobic kl. 17.30 – 18.15</p>' +
    '<h2>Svømmehallen på Stridsklev</h2><p>Badstue er åpen.</p><h2>Priser</h2><p>Badstue er åpen.</p></main>';
  applyAmenityPage(page, section, html, checkedAt);
  assert.deepEqual(section.amenities.classes, { available: true, source: { url: page.url, checkedAt } });
  assert.equal(section.amenities.sauna.available, null);
  const previous = structuredClone(section);
  applyAmenityPage(page, section, html, "2026-12-13T10:00:00Z");
  for (const altered of [
    html.replace("Svømmehallen på Stridsklev", "Annet bad"),
    html.replace("<p hidden>", "<h2>Annet bad</h2><p>"),
    html.replace("<main>", "<main><h2>Kjølnesbadet</h2>"),
  ]) assert.throws(() => applyAmenityPage(page, section, altered, checkedAt), /boundaries/u);
  assert.deepEqual(section, previous);
});

test("Asker reuses verified operator downloads while failed filter downloads allow timetable retry", async () => {
  const facility = venue("no-holmen-svommehall");
  const section = facility.sections[0];
  const html = '<title>Holmen svømmehall | Asker kommune</title><main><h1>Holmen svømmehall</h1>' +
    '<p>tørrbadstue i hver garderobe, treningsrom, sosialrom, kafe</p></main>';
  for (const failFirst of [false, true]) {
    let calls = 0;
    const candidate = await refreshNordicCatalogue({ ...catalogue, facilities: [facility] }, {
      now: new Date(checkedAt), report() {},
      fetchImpl: async url => {
        if (url !== section.website) return new Response("No holiday evidence", { status: 404 });
        calls++;
        return failFirst && calls === 1 ? new Response("Unavailable", { status: 404 }) : new Response(html);
      },
    });
    const result = candidate.facilities[0].sections[0];
    assert.equal(calls, failFirst ? 2 : 1);
    assert.deepEqual(result.hours, section.hours);
    if (failFirst) assert.deepEqual(result.amenities, section.amenities);
    else assert.deepEqual(result.amenities.gym, { available: true, source: { url: section.website, checkedAt } });
  }
});
