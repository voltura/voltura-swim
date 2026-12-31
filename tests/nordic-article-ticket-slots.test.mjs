import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { ticketReviewSlots, stableNordicArticleTicketSlots } from "../scripts/nordic-review-slots.mjs";
import { nordicArticleTicketBaseline } from "../scripts/nordic-article-ticket-slot-baseline.mjs";
import { nordicVisitorReviews } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";

const urlsByMarket = new Map(["ax", "dk", "no", "is"].map(market => [market, new Set()]));
for (const collection of [nordicVisitorReviews, nordicPoolReviews, nordicTicketReviews]) {
  for (const [id, reviews] of collection) for (const rule of reviews) {
    if (rule.digest && rule.destination && rule.offer) urlsByMarket.get(id.slice(0, 2)).add(rule.url);
  }
}

test("all deployed Nordic article tariff URLs retain their original balanced slots", () => {
  for (const [market, urls] of urlsByMarket) {
    const current = stableNordicArticleTicketSlots(market, urls);
    const baseline = new Map(nordicArticleTicketBaseline[market].flatMap((group, slot) =>
      group.split(" ").filter(Boolean).map(key => [key, slot])));
    const key = url => createHash("sha256").update(url).digest().subarray(0, 12).toString("base64url");
    const historical = [...urls].filter(url => baseline.has(key(url)));
    // Initial migration and future unchanged historical inventory must
    // reproduce the exact deployed sorted assignment. Removals do not
    // recompute it; all surviving historical routes still match their pin.
    if (historical.length === baseline.size) assert.deepEqual(
      new Map(historical.map(url => [url, current.get(url)])), ticketReviewSlots(historical), market);
    for (const url of historical) assert.equal(current.get(url), baseline.get(key(url)), market);
    const counts = Map.groupBy(current.values(), slot => slot);
    assert.ok([...counts.values()].every(group => group.length <= Math.ceil(urls.size / 24) + 2), market);
  }
});

test("adding, removing and reordering Nordic article tariff sources cannot move existing slots", () => {
  for (const [market, values] of urlsByMarket) {
    const urls = [...values];
    const current = stableNordicArticleTicketSlots(market, urls);
    const additions = ["https://example.invalid/a-tariff", "https://example.invalid/z-tariff"];
    const more = stableNordicArticleTicketSlots(market, [...additions, ...urls.toReversed()]);
    const fewer = stableNordicArticleTicketSlots(market, [additions[1], ...urls.slice(1)]);
    for (const [url, slot] of current) {
      assert.equal(more.get(url), slot, market);
      if (url !== urls[0]) assert.equal(fewer.get(url), slot, market);
    }
    assert.equal(more.get(additions[1]), fewer.get(additions[1]));
    assert.ok(additions.every(url => Number.isInteger(more.get(url)) && more.get(url) >= 0 && more.get(url) < 24));
  }
  assert.throws(() => stableNordicArticleTicketSlots("se", []), /Unknown/);
});
