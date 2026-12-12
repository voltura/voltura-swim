import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";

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
