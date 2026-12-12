import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

test("Copenhagen spa additions preserve separate branches, access terms and attributed covers on replay", () => {
  const ids = new Set(["copenhot-lille-sibirien", "sauna-house-nordhavn", "la-banchina",
    "sauna85-amager", "sauna85-nordvest", "sofiebadet", "amazing-space-angleterre", "arndal-spa"]
    .map(slug => "dk-" + slug));
  const baseline = structuredClone(catalogue);
  baseline.facilities = baseline.facilities.filter(facility => !ids.has(facility.id));
  const size = baseline.facilities.length;
  assert.equal(addReviewedVenues(baseline, catalogue), true);
  assert.equal(addReviewedVenues(baseline, catalogue), false);
  assert.equal(baseline.facilities.length, size + ids.size);
  const covers = facilityThumbnails(baseline.facilities);
  const photos = new Set();
  for (const venue of baseline.facilities.slice(size)) {
    const [section] = venue.sections;
    assert.equal(venue.municipalityCode, "101");
    assert.ok(section.address && section.location.length === 2);
    assert.equal(section.amenities.sauna.available, true);
    assert.ok(section.visit.notes.length && section.booking[0].url);
    assert.deepEqual(section.hours, []);
    if (venue.id.startsWith("dk-sauna85-")) {
      assert.equal(new URL(section.website).hash, "#" + venue.id.slice("dk-sauna85-".length));
    }
    const cover = covers.get(section.id);
    assert.ok(cover.publisher && cover.caption);
    assert.equal(cover.source, section.website);
    assert.ok(gallery(venue).some(photo => photo.url === cover.url));
    photos.add(cover.url);
  }
  assert.equal(photos.size, ids.size);
});
