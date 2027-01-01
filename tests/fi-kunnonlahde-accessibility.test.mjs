import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { matchesFinnishVisitorReview, recordFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";

const review = finnishVisitorReviews.find(row => row.section === "fi-kunnonlahde-uimahalli");
const entry = review.entries.find(row => row.url === "https://www.kunnonlahde.fi/esteettomyys/");
const now = "2026-12-31T23:40:00Z";
const venue = () => ({
  id: review.section, name: review.name, website: review.website, environment: review.environment,
  address: review.address, amenities: { accessible: { available: null }, hotTub: { available: true } },
  hours: [{ label: "Existing opening evidence" }], exceptions: [], pools: [],
  admission: [{ title: "Existing admission evidence" }], sources: { hours: { url: review.website } },
});

test("Kunnonlähde's own pool accessibility page fills only the unanswered facility", () => {
  const section = venue(), initial = structuredClone(section);
  const facility = { id: review.section, municipalityCode: review.code, sections: [section] };
  assert.equal(matchesFinnishVisitorReview(review, facility, section), true);
  assert.equal(matchesFinnishVisitorReview(review, { ...facility, id: "fi-kankaanpaan-uimahalli" }, section), false);
  assert.equal(matchesFinnishVisitorReview(review, facility, { ...section, address: "Jämintie 10" }), false);
  assert.equal(recordFinnishVisitorFacts(section, entry, now), true);
  assert.deepEqual(section.amenities.accessible, {
    available: true,
    source: { url: entry.url, checkedAt: entry.checkedAt },
    note: entry.amenityNotes.accessible,
    guidance: entry.amenityNotes.accessible,
  });
  assert.match(section.amenities.accessible.note, /portaiden, luiskan tai tarvittaessa hissin/u);
  for (const field of ["hours", "exceptions", "pools", "admission", "sources"]) assert.deepEqual(section[field], initial[field]);
  assert.deepEqual(section.amenities.hotTub, initial.amenities.hotTub);
  const independentlyKnown = venue();
  independentlyKnown.amenities.accessible = { available: false, source: { url: review.website, checkedAt: now } };
  const existing = structuredClone(independentlyKnown);
  assert.equal(recordFinnishVisitorFacts(independentlyKnown, entry, now), false);
  assert.deepEqual(independentlyKnown, existing);
  assert.equal(recordFinnishVisitorFacts(venue(), entry, "2026-12-31T00:00:00Z"), false);
});
