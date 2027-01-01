import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { matchesFinnishVisitorReview, recordFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";

for (const [id, url, note] of [
  ["fi-kankaanpaan-uimahalli", "https://www.visitkankaanpaa.fi/palvelut/syo-ja-juo/kahvilat/", /Pisara.*Jämintie 10/u],
  ["fi-seinajoen-uimahalli", "https://www.cafeshopvapari.fi/yhteystiedot.html", /Vapari.*uimahalli-urheilutalossa/u],
  ["fi-uimahalli-vesihiisi", "https://www.rovaniemi.fi/Vapaa-aika/Liikuntapalvelut/Uimahalli", /sisääntuloaulassa on pieni kahvio/u],
]) {
  test(id + ": independent café operating at exact venue is a café fact only", () => {
    const review = finnishVisitorReviews.find(r => id === r.section);
    const entry = review.entries.find(e => e.url === url);
    const section = {
      id, name: review.name, website: review.website, environment: review.environment, address: review.address,
      amenities: { accessible: { available: true } }, hours: [], exceptions: [], pools: [], admission: [], sources: {},
    };
    const f = { id, municipalityCode: review.code, sections: [section] };
    assert(matchesFinnishVisitorReview(review, f, section));
    assert(!matchesFinnishVisitorReview(review, f, { ...section, address: "Nearby cafe" }));
    const before = structuredClone(section);
    assert(!recordFinnishVisitorFacts(section, entry, "2026-12-31T12:00:00Z"));
    assert.deepEqual(section, before);
    assert(recordFinnishVisitorFacts(section, entry, "2027-01-01T00:00:00Z"));
    assert.equal(section.amenities.cafe.available, true);
    assert.equal(section.amenities.cafe.source.url, url);
    assert.match(section.amenities.cafe.note, note);
    assert.deepEqual({ ...section, amenities: { accessible: section.amenities.accessible } }, before);
    const independentlyClosed = structuredClone(before);
    independentlyClosed.amenities.cafe = { available: false };
    const negative = structuredClone(independentlyClosed);
    assert(!recordFinnishVisitorFacts(independentlyClosed, entry, "2027-01-01T00:00:00Z"));
    assert.deepEqual(independentlyClosed, negative);
  });
}
