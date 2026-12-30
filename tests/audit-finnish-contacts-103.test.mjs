import assert from "node:assert/strict";
import { test } from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { finnishContactReviews } from "../scripts/finnish-contact-reviews.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { phoneContacts } from "../src/phone.ts";

test("Finnish reception contacts reach the right venue, remain dialable and keep the dated review", () => {
  const snapshot = structuredClone(seed);
  const sections = new Map(snapshot.facilities.flatMap(f => f.sections.map(s => [s.id, s])));
  const reviews = Object.entries(finnishContactReviews);
  for (const [id, review] of reviews) {
    const section = sections.get(id);
    assert.equal(section?.website, review.website ?? review.url, id);
    assert.equal(new URL(review.url).protocol, "https:");
    assert.ok(review.phone || review.email, id);
    if (review.phone) {
      assert.match(review.phone, /^\+358[1-9]\d{6,10}$/u, id);
      assert.deepEqual(phoneContacts(review.phone, "fi").map(p => p.number), [review.phone], id);
    }
    if (review.email) assert.match(review.email, /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/iu, id);
    delete section.contact;
    delete section.sources.contact;
  }
  applyReviewedSections(snapshot, seed, "2026-12-31T12:00:00Z");
  for (const [id, review] of reviews) {
    const section = sections.get(id);
    for (const key of ["phone", "email"]) if (review[key]) {
      assert.equal(section.contact?.[key], review[key], id);
      assert.equal(section.contact?.[key + "Source"], review.url, id);
    }
    assert.equal(section.sources.contact?.checkedAt, review.checkedAt, id);
  }
  validateMarketCatalogue("fi", snapshot);
});
