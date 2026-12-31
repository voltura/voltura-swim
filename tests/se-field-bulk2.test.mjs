import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swedishAmenityArticle, swedishAmenityPages as pages, refreshSwedishAmenities as refreshSweden } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";

const cases = [
  ["soderkopings-brunn-spa", "babysim", "sbrunn"],
  ["soderkopings-brunn-spa", "gym", "sbrunn"],
  ["akerbobadet-utomhus", "classes", "aker"],
  ["lagedammsbadet", "gym", "horby-sport"],
  ["lagedammsbadet-utomhus", "cafe", "horby-rules"],
];
const slots = weeklyReviewSlots(swedishAmenityReviews.map(r => r.url));
const run = async (_, fn) => fn();
for (const [id, key, fixture] of cases) {
  test(id + ": reviewed " + key + " preserves the named section and proof", async () => {
    const matches = swedishAmenityReviews.filter(r => r.sectionId === id && r.key === key);
    assert.equal(matches.length, 1);
    const r = matches[0];
    const [name, operator, municipalityCode, sName, address, environment, reservationOnly] = r.destination;
    const s = { id, name: sName, address, environment, reservationOnly, website: r.website, amenities: {} };
    const f = { id: r.facilityId, name, operator, municipalityCode, sections: [s] };
    const html = read(new URL("./fixtures/se-field-bulk2-2026-12-31/" + fixture + ".html", import.meta.url), "utf8");
    const a = swedishAmenityArticle(html, r.url);
    assert.equal(a.digest, r.digest);
    assert.ok(a.text.includes(r.proof));
    assert.ok(pages(f, s, r.checkedAt.slice(0, 10)).some(x => x.url === r.url && x.keys.includes(key)));
    assert.deepEqual(pages(f, { ...s, address: address + " ändrad" }, r.checkedAt.slice(0, 10)), []);
    let at = new Date(Date.parse(r.checkedAt) + 1800000).toISOString();
    while (reviewSlot(at) !== slots.get(r.url)) at = new Date(Date.parse(at) + 1800000).toISOString();
    await refreshSweden([f], new Map(), async url => { assert.equal(url, r.url); return html; }, run, at, at.slice(0, 10));
    assert.deepEqual(s.amenities[key], { available: r.available, source: { url: r.url, checkedAt: at }, guidance: r.guidance });
    const old = structuredClone(s);
    const next = new Date(Date.parse(at) + 7 * 86400000).toISOString();
    let rejected = false;
    await refreshSweden([f], new Map([[s.id, old]]), async () => html.replace("</main>", "<p>New visitor rule</p></main>"), async (_, fn) => { await assert.rejects(fn); rejected = true; }, next, next.slice(0, 10));
    assert.ok(rejected);
    assert.deepEqual(s.amenities[key], old.amenities[key]);
  });
}
