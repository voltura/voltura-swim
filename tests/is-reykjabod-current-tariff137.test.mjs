import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venue=seed.facilities.find(f=>f.id==="is-reykjabod");
test("Reykjaböð exact current shown starting prices replace the named historical offers only",()=>{
  const rules=nordicTicketReviews.get(venue.id);
  const review=rules.find(r=>r.checkedAt==="2027-01-02T03:43:10.892Z");
  const old=rules.find(r=>r.checkedAt==="2026-12-30T09:22:10.475Z");
  assert.equal(old.until,review.checkedAt);
  const pages=nordicReviewedArticles("is",venue,"2027-01-02T07:00:00Z",true);
  assert.ok(pages.some(p=>p.rules.includes(review)));
  assert.ok(!pages.some(p=>p.rules.includes(old)));
  for(const previous of [review.previous,...review.previousAlternatives]) {
    const section=structuredClone(venue.sections[0]);
    section.admission=[structuredClone(previous)];
    const before=structuredClone(section),source={url:review.url,checkedAt:review.checkedAt};
    assert.ok(recordNordicTicket(section,review,source));
    assert.deepEqual(section.admission,[{...source,...review.offer}]);
    section.admission=before.admission;
    assert.deepEqual(section,before);
    section.admission=[{...previous,prices:["Independent product"]}];
    const other=structuredClone(section);
    assert.equal(recordNordicTicket(section,review,source),false);
    assert.deepEqual(section,other);
  }
});
