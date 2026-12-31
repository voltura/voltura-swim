import { test } from "node:test";
import assert from "node:assert/strict";
import { applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { admissionVisible } from "../src/model.ts";

function site(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    reservationOnly: item.reservationOnly,
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.url, checkedAt: "2026-12-01T10:00:00Z" })),
  };
  const facility = { id: item.facility ?? item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  return { section, facility, catalogue: { market: item.section.slice(0, 2), facilities: [facility] } };
}

test("initial publication uses each Finnish or Åland ticket's original timestamp once", () => {
  for (const item of finnishTicketReviews) {
    const { catalogue, section } = site(item);
    const at = delta => new Date(Date.parse(item.checkedAt) + delta).toISOString();
    assert.equal(applyReviewedFinnishTickets(catalogue, at(-1)), false);
    assert.equal(applyReviewedFinnishTickets(catalogue, at(86_400_001)), false);
    assert.equal(applyReviewedFinnishTickets(catalogue, at(1800000)), true, item.section);
    const fresh = structuredClone(section);
    for (const offer of section.admission) {
      assert.equal(offer.checkedAt, item.checkedAt);
      assert.equal(admissionVisible(offer, new Date(at(86_400_001))), false);
    }
    assert.equal(applyReviewedFinnishTickets(catalogue, at(3600000)), false);
    assert.deepEqual(section, fresh);
    section.admission[0].checkedAt = at(60000);
    assert.equal(applyReviewedFinnishTickets(catalogue, at(3600000)), false);
  }
});

test("ticket publication refuses changed destinations, terms, and a 24-hour window past the season", () => {
  const item = finnishTicketReviews.find(x => x.through);
  const { catalogue, section, facility } = site(item);
  const after = new Date(Date.parse(item.through) + 3600000).toISOString();
  assert.equal(finnishTicketPages(catalogue.market, facility, after, true).length, 0);
  const old = structuredClone(section);
  section.address = "Moved";
  assert.equal(applyReviewedFinnishTickets(catalogue, item.checkedAt), false);
  Object.assign(section, old);
  section.admission[0].terms.push("Different ticket");
  assert.equal(applyReviewedFinnishTickets(catalogue, item.checkedAt), false);
});
