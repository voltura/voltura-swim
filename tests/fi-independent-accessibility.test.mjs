import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { matchesFinnishVisitorReview, recordFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";

const cases = [
  ["fi-karkolan-uimahalli", "https://vammaiskortti.fi/Vammaiskorttikohteet/karkolan-uimahalli/", /Vammaiskortti-ilmoituksen mukaan.*ei ole vahvistettu/u],
  ["fi-kiuruveden-uimahalli", "https://vammaiskortti.fi/Vammaiskorttikohteet/kiuruveden-uimahalli/", /\(2024\).*ei ole vahvistettu/u],
  ["fi-lahden-uimahalli", "https://www.kuntoutusasema.fi/", /Allasterapian järjestäjä.*allasnosturi.*muilla uintivuoroilla uimahallilta/u],
  ["fi-mustan-sauna-raahe", "https://visitraahe.fi/mustan-sauna-ja-avantouinti", /matkailusivu merkitsee kohteen esteettömäksi.*ei ole vahvistettu/u],
  ["fi-vesiliikuntakeskus-aaltoalvari", "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari/aaltoalvarin-altaat", /Kolme ennakkoon varattavaa.*Vastasauna ei ole esteetön.*ei ole vahvistettu/u],
  ["fi-vesiliikuntakeskus-sampola", "https://vammaiskortti.fi/Vammaiskorttikohteet/vesiliikuntakeskus-sampola/", /\(2023\).*ei ole vahvistettu/u],
];
const now = "2026-12-31T23:59:59Z";
for (const [sectionId, url, scope] of cases) {
  test(sectionId + " preserves operator-reported accessibility scope and other facts", () => {
    const review = finnishVisitorReviews.find(row => row.section === sectionId);
    const entry = review.entries.find(row => row.url === url);
    const section = {
      id: review.section, name: review.name, website: review.website, environment: review.environment, address: review.address,
      amenities: { classes: { available: true } }, hours: [], exceptions: [], pools: [], admission: [], sources: {},
    };
    const facility = { id: sectionId, municipalityCode: review.code, sections: [section] };
    assert.equal(matchesFinnishVisitorReview(review, facility, section), true);
    assert.equal(matchesFinnishVisitorReview(review, facility, { ...section, name: "Separate venue" }), false);
    assert.equal(matchesFinnishVisitorReview(review, { ...facility, municipalityCode: "999" }, section), false);
    const before = structuredClone(section);
    assert.equal(recordFinnishVisitorFacts(section, entry, "2026-12-31T12:00:00Z"), false);
    assert.deepEqual(section, before);
    assert.equal(recordFinnishVisitorFacts(section, entry, now), true);
    assert.deepEqual(section.amenities.accessible, {
      available: true, source: { url, checkedAt: entry.checkedAt }, note: entry.amenityNotes.accessible, guidance: entry.amenityNotes.accessible,
    });
    assert.match(section.amenities.accessible.note, scope);
    assert.deepEqual({ ...section, amenities: { classes: section.amenities.classes } }, before);
    const knownNegative = structuredClone(before);
    knownNegative.amenities.accessible = { available: false, source: { url: review.website, checkedAt: now } };
    const knownBefore = structuredClone(knownNegative);
    assert.equal(recordFinnishVisitorFacts(knownNegative, entry, now), false);
    assert.deepEqual(knownNegative, knownBefore);
    assert.equal(recordFinnishVisitorFacts(section, entry, "2027-01-01T04:00:00Z", true), true);
    assert.equal(section.amenities.accessible.source.checkedAt, "2027-01-01T04:00:00Z");
  });
}
