import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { danishDestinationAmenities } from "../scripts/danish-destination-reviews.mjs";

const ids = ["dk-aire", "dk-borupgaard", "dk-lubker", "dk-nimat-spa", "dk-loekken-klit-badeland"];
const rows = danishDestinationAmenities.filter(row => ids.includes(row.sectionId) &&
  (row.amenities.babysim || row.amenities.relaxArea));
assert.equal(rows.length, ids.length);
for (const row of rows) {
  test(row.sectionId + ": venue-bound operator fact and fail-closed article refresh", () => {
    const id = row.sectionId;
    const [name, operator, municipalityCode, sectionName, address, environment, reservationOnly] = row.destination;
    const key = row.amenities.babysim ? "babysim" : "relaxArea";
    const available = key === "relaxArea";
    const section = { id, name: sectionName, address, environment, reservationOnly, website: row.website,
      amenities: { [key]: { available: null } }, sources: {}, pools: [], visit: { notes: [], links: [] } };
    const facility = { id, name, operator, municipalityCode, sections: [section] };
    const html = readFileSync(new URL("./fixtures/danish-spa-age-2026-12-31/" + id + ".html", import.meta.url), "utf8");
    const article = reviewedArticleFingerprint(html, row.url);
    assert.equal(article.digest, row.digest);
    assert.ok(article.text.includes(row.amenities[key]));
    const at = new Date(Date.parse(row.checkedAt) + 3600000).toISOString();
    const page = nordicReviewedArticles("dk", facility, at, true).find(p => p.url === row.url && p.keys.includes(key));
    assert.ok(page);
    const wrong = { ...facility, sections: [{ ...section, address: "Other venue" }] };
    assert.ok(!nordicReviewedArticles("dk", wrong, at, true).some(p => p.url === row.url && p.keys.includes(key)));
    const prior = structuredClone(section);
    prior.amenities[key] = { available: !available, source: { url: "https://example.com/other-evidence", checkedAt: at } };
    assert.equal(recordNordicVisitorFacts(prior, row, { url: row.url, checkedAt: row.checkedAt }), false);
    assert.equal(prior.amenities[key].available, !available);
    applyNordicReviewedArticle(page, section, html, at);
    assert.deepEqual(section.amenities[key], { available, source: { url: row.url, checkedAt: at } });
    const retained = structuredClone(section);
    assert.throws(() => applyNordicReviewedArticle(page, section, html.replace("</main>", "<p>Changed operator conditions.</p></main>"), at));
    assert.deepEqual(section, retained);
    if (id === "dk-aire") {
      assert.throws(() => applyNordicReviewedArticle(page, section, html.replace("You must be at least 18 years old.", "All ages are welcome."), at));
      assert.throws(() => applyNordicReviewedArticle(page, section, html.replace('class="accordion__trigger"', 'class="accordion__trigger" hidden'), at));
      assert.throws(() => applyNordicReviewedArticle(page, section, html.replace("What is the minimum age?", "What time do you open?"), at));
    }
  });
}
