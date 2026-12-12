import assert from "node:assert/strict";
import test from "node:test";
import { icelandDecemberPages } from "../scripts/iceland-december-amenities.mjs";
import { applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";

const samples = [
  ["is-stapalaug", "sauna", "<ul><li>Gufubað</li><li>Infrarauður klefi</li></ul>"],
  ["is-sundlaug-kopavogs", "sauna", "<ul><li>Gufubað.</li><li>Eimbað er í boði.</li></ul>"],
  ["is-sundlaug-olafsvikur", "sauna", "<p>Kaldan pott utandyra Gufubað Infrarauða gufu</p>"],
  ["is-sundlaugin-a-fludum", "sauna", "<p>Þar eru einnig tveir heitir pottar, kalt kar, náttúrulegt gufubað og infra rauður klefi.</p>"],
  ["is-riverside-spa-selfoss", "relaxArea", "<p>sánu og notalegu slökunarherbergi þar sem hægt er að leggjast niður í hægindarstólum undir róandi tónlist</p>"],
];

for (const [id, key, sample] of samples) {
  test(`${id} requires visible venue-specific evidence for ${key}`, () => {
    const page = { ...new Map(icelandDecemberPages).get(id), sectionId: id };
    const section = { id, amenities: {} };
    const checkedAt = "2026-12-12T08:41:12Z";
    const html = body => `<title>${page.title}</title><main><h1>${page.heading ?? "Hótel Selfoss spa"}</h1>${body}</main>`;
    assert.throws(() => applyAmenityPage(page, { ...section, id: "is-other" }, html(sample), checkedAt), /identity changed/);
    applyAmenityPage(page, section, html(`Gufubað<div hidden>${sample}</div>`), checkedAt);
    assert.deepEqual(section.amenities, {});
    applyAmenityPage(page, section, html(sample), checkedAt);
    assert.deepEqual(section.amenities, { [key]: { available: true, source: { url: page.url, checkedAt } } });
  });
}
