import test from "node:test";
import assert from "node:assert/strict";
import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

const rule = icelandTicketReviews.find(r => r.sectionId === "is-blue-lagoon" && r.retireOnVerifiedImport);
const source = {url:rule.url, checkedAt:rule.checkedAt};
const section = (checkedAt="2026-12-30T00:00:00Z") => ({
  id:rule.sectionId, admission:[], visit:{notes:[rule.retiredPriceNote,"Other guidance"]},
  sources:{visit:{url:"https://example.invalid/",checkedAt}},
});

test("Blue Lagoon verified current tariff retires only its exact stale price without restamping visit", () => {
  const s = section(), oldVisit = structuredClone(s.sources.visit);
  assert.ok(recordNordicTicket(s,rule,source));
  assert.deepEqual(s.visit.notes,[rule.remainingNote,"Other guidance"]);
  assert.deepEqual(s.sources.visit,oldVisit);
  assert.deepEqual(s.admission,[{...source,...rule.offer}]);
  const later=section("2027-01-02T00:00:00Z");
  assert.ok(recordNordicTicket(later,rule,source));
  assert.deepEqual(later.visit.notes,[rule.retiredPriceNote,"Other guidance"]);
});

test("Blue Lagoon refuses unrelated, unobserved, expired or future imports without removing any note", () => {
  const foreign=section(); foreign.id="other";
  const independent=section();
  independent.admission=[{url:"https://independent.invalid/",checkedAt:source.checkedAt,prices:["Independent"]}];
  for(const [s,r,proof] of [
    [foreign,rule,source],
    [independent,rule,source],
    [section(),rule,{...source,checkedAt:"2026-12-31T23:59:59Z"}],
    [section(),rule,{...source,checkedAt:"2028-01-01T00:00:00Z"}],
    [section(),{...rule,from:"2027-01-02T00:00:00Z"},source],
  ]) {
    const before=structuredClone(s);
    assert.ok(!recordNordicTicket(s,r,proof));
    assert.deepEqual(s,before);
  }
});
