import { assertNorwegianReplay } from "./helpers/norwegian-replay.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { addReviewedVenues, applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";

const current = "https://www.oppkokbadstue.no/badstuer/elnesvagen";
const previous = "https://www.oppkokbadstue.no/elnesvagen";
const checkedAt = "2026-12-12T08:41:12.884Z";
const seed = {
  market: "no",
  facilities: catalogue.facilities.filter(facility => facility.id === "no-oppkok-elnesvagen"),
  coverage: catalogue.coverage.filter(entry => entry.municipalityCode === "1579"),
};
const legacy = () => JSON.parse(JSON.stringify(seed).replaceAll(current, previous));

test("OPPKOK Elnesvågen repairs the moved page once while keeping reservation and proof data", () => {
  assert.equal(seed.facilities[0].sections[0].website, current);
  assert.ok(!JSON.stringify(seed).includes(previous));
  const active = legacy();
  const section = active.facilities[0].sections[0];
  section.booking.push({ title: "Other", url: "https://www.oppkokbadstue.no/" });
  section.sources.facts.checkedAt = "2026-12-11T12:00:00.000Z";
  section.visit.notes.push("Local note");
  const expected = JSON.parse(JSON.stringify(active).replaceAll(previous, current));
  assert.equal(applyReviewedSections(active, seed, checkedAt), true);
  assert.deepEqual(active, expected);
  assert.equal(applyReviewedSections(active, seed, checkedAt), false);
});

test("OPPKOK Elnesvågen requires matching destination and reviewed seed", () => {
  for (const change of [
    active => { active.facilities[0].id = "no-other"; },
    active => { active.facilities[0].sections[0].website = "https://www.oppkokbadstue.no/"; },
    active => { active.facilities[0].sections[0].address = "Other"; },
    (_, review) => { review.facilities[0].operator = "Other"; },
    (_, review) => { review.facilities[0].sections[0].website = previous; },
  ]) {
    const active = legacy();
    const review = structuredClone(seed);
    change(active, review);
    const before = structuredClone(active);
    assert.equal(applyReviewedSections(active, review, checkedAt), false);
    assert.deepEqual(active, before);
  }
});

test("OPPKOK branch review adds reservation-only saunas with exact maps and credited covers", () => {
  const branches = new Set(["drammen", "molde-fjordhotell", "geiranger", "andalsnes", "lubbenes", "nordlandet",
    "nausta", "padelsenteret", "villsaugarden", "goma", "kviltorp-camping", "sagafjord"].map(slug => "no-oppkok-" + slug));
  const baseline = structuredClone(catalogue);
  baseline.facilities = baseline.facilities.filter(facility => !branches.has(facility.id));
  const size = baseline.facilities.length;
  assert.equal(addReviewedVenues(baseline, catalogue), true);
  assertNorwegianReplay(baseline);
  assert.equal(addReviewedVenues(baseline, catalogue), false);
  assert.equal(baseline.facilities.length, size + branches.size);
  const covers = facilityThumbnails(baseline.facilities);
  for (const venue of baseline.facilities.slice(size)) {
    const [section] = venue.sections;
    const url = "https://www.oppkokbadstue.no/badstuer/" + venue.id.slice("no-oppkok-".length);
    assert.equal(section.website, url);
    assert.equal(section.amenities.sauna.source.url, url);
    assert.equal(section.reservationOnly, true);
    assert.equal(section.booking[0].url, url);
    assert.equal(section.location.length, 2);
    assert.deepEqual(section.hours, []);
    assert.equal(section.sources.hours.checkedAt, "");
    const cover = covers.get(section.id);
    assert.ok(cover.publisher && cover.caption);
    assert.equal(cover.source, url);
    assert.ok(gallery(venue).some(photo => photo.url === cover.url));
  }
});
