import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { matchesFinnishVisitorReview, recordFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";

const cafes = [
  ["fi-uunisauna-karkkila", "https://uunisauna.fi/pages/ohjeita-saapujalle", /kahvila ja baari.*saunomisen ajan/u],
  ["fi-vuokatin-uimahalli", "https://vuokattiareena.fi/ruokailu/", /samassa Vuokatti Areenan liikuntakeskuksessa/u],
  ["fi-haapaveden-uimahalli", "https://www.haapavesi.fi/liikuntahalli", /uimahalli Lakkuunissa/u],
  ["fi-keravan-uimahalli", "https://paalupartners.fi/toimipaikat", /sisäuimahallissa/u],
  ["fi-lammin-uimahalli", "https://www.tgcafe.fi/kahvilat", /TG Café Lammi/u],
  ["fi-virkistysuimala-neidonkeidas", "https://www.tgcafe.fi/kahvilat", /TG Café Neidonkeidas/u],
  ["fi-kulttuurisauna-helsinki", "https://www.myhelsinki.fi/visit/eat-and-drink/quirky-cafes-in-helsinki-that-the-locals-love/", /erillinen kahvikioski/u],
  ["fi-rovaniemi-sauna-world", "https://laplandwinterpark.com/experiences/rovaniemi-sauna-world-lunch-buffet-bundle/", /Hawu-ravintolassa.*saunavierailun yhteydessä/u],
  ["fi-oittaan-talviuintipaikka-espoo", "https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat/oittaan-talviuintipaikka", /ulkoilukeskuksen kivinavetassa.*saunatilojen pääsyliput/u],
];
for (const [id, url, scope] of cafes) {
  test(id + ": exact current café review does not generalize to a separate venue or field", () => {
    const review = finnishVisitorReviews.find(r => id === r.section);
    const entry = review.entries.find(e => e.url === url);
    const section = {
      id, name: review.name, website: review.website, environment: review.environment, address: review.address,
      amenities: { accessible: { available: true } }, hours: [], exceptions: [], pools: [], admission: [], sources: {},
    };
    const f = { id, municipalityCode: review.code, sections: [section] };
    assert(matchesFinnishVisitorReview(review, f, section));
    assert(!matchesFinnishVisitorReview(review, f, { ...section, address: "Different venue at a nearby address" }));
    const before = structuredClone(section);
    assert(!recordFinnishVisitorFacts(section, entry, "2026-12-31T12:00:00Z"));
    assert.deepEqual(section, before);
    assert(recordFinnishVisitorFacts(section, entry, "2027-01-01T01:00:00Z"));
    assert.equal(section.amenities.cafe.available, true);
    assert.equal(section.amenities.cafe.source.url, url);
    assert.match(section.amenities.cafe.note, scope);
    assert.deepEqual({ ...section, amenities: { accessible: section.amenities.accessible } }, before);
    const knownNegative = structuredClone(before);
    knownNegative.amenities.cafe = { available: false, source: { url: review.website, checkedAt: "2027-01-01T01:00:00Z" } };
    const negative = structuredClone(knownNegative);
    assert(!recordFinnishVisitorFacts(knownNegative, entry, "2027-01-01T01:00:00Z"));
    assert.deepEqual(knownNegative, negative);
  });
}
