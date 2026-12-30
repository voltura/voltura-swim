import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { laugarasFaq, laugarasFaqFingerprint } from "../scripts/laugaras-faq.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { suomiLocationReviews } from "../scripts/suomi-location-reviews.mjs";
import { suomiLocationArticle } from "../scripts/suomi-service-locations.mjs";

test("Laugarás verifies both openable FAQ answers and keeps unrelated hidden content out", () => {
  const panel = (id, label, content) => '<h3><button aria-expanded="false" id="' + id + '">' + label +
    '</button></h3><div role="region" aria-labelledby="' + id + '" hidden><p>' + content + "</p></div>";
  const age = panel("age", "Is there an age limit for entry?", "Guests aged 5 and older.");
  const water = panel("water", "What is the water temperature of the lagoon?", "Typically 38–40°C.");
  const html = "<title>FAQ</title><main>" + age + water + panel("other", "Other?", "Unrelated") + "</main>";
  const { text, digest } = reviewedArticleFingerprint(html, laugarasFaq);
  assert.match(text, /5 and older/);
  assert.match(text, /38–40°C/);
  assert.doesNotMatch(text, /Unrelated/);
  assert.notEqual(laugarasFaqFingerprint(html.replace("38", "35")).digest, digest);
  for (const broken of [html.replace(age, ""), html.replace(age, age + age), html.replace('labelledby="age"', 'labelledby="water"'),
    html.replace("button", "button disabled"), html.replace("for entry", "for dining")]) {
    assert.throws(() => laugarasFaqFingerprint(broken));
  }
});

test("Finnish service cards must match the specific public changing-room panel", () => {
  const { url } = suomiLocationReviews[0];
  const panel = (label, text) => '<div class="fi-expander"><div class="fi-expander_title-button">' +
    '<button aria-controls="_content" aria-expanded="false">' + label + "</button></div>" +
    '<div class="fi-expander_content" aria-hidden="true" id="_content" role="region">' +
    '<div class="listed-content-item-content"><ul><li>' + text + "</li></ul></div></div></div>";
  const card = panel("Pukutila, pesutila ja sauna", "Sauna on miesten/naisten pukutilan yhteydessä.");
  const html = '<title>Espoo</title><link rel="canonical" href="' + url + '"><main><h1>Espoonlahden uimahalli</h1>' +
    panel("Sisätilat", "Not the selected panel") + card + "</main>";
  const { text, digest } = suomiLocationArticle(html, url);
  assert.match(text, /Sauna on/);
  assert.doesNotMatch(text, /Not the selected panel/);
  assert.notEqual(suomiLocationArticle(html.replace("Sauna on", "Ei saunaa"), url).digest, digest);
  for (const broken of [html.replace(card, card + card), html.replace(card, ""), html.replace(url, url + "/"),
    html.replace(card, card.replace('controls="_content"', 'controls="other"'))]) {
    assert.throws(() => suomiLocationArticle(broken, url));
  }
});

test("Finnish city facility confirmations apply only to the same seed and active address", async () => {
  for (const review of suomiLocationReviews) {
    const { facilityId, sectionId, key, url, checkedAt } = review;
    const source = { url, checkedAt };
    const subset = { ...seed, cardThumbnails: undefined, facilities: seed.facilities.filter(f => f.id === facilityId) };
    const get = c => c.facilities[0].sections.find(s => s.id === sectionId);
    const refresh = (c, now) => refreshNordicCatalogue(c, {
      now, reviewedSeed: subset, canStartSource: () => false, report() {}, fetchImpl: assert.fail,
    });
    const input = structuredClone(subset);
    get(input).amenities[key] = { available: null };
    const before = new Date(Date.parse(checkedAt) - 1000), after = new Date(Date.parse(checkedAt) + 60_000);
    assert.equal(get(await refresh(input, before)).amenities[key]?.available ?? null, null);
    assert.deepEqual(get(await refresh(input, after)).amenities[key], { available: true, source });
    get(input).address += " (different entrance)";
    assert.equal(get(await refresh(input, after)).amenities[key]?.available ?? null, null);
  }
});
