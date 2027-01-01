import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {alandPoolVisitorReviews} from "../scripts/aland-pool-reviews.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
const at="2027-01-01T03:18:00.000Z";

test("Åland hotel booking profiles retain resort gym scope without generic group-programme inference",()=>{
  for (const [id,field,url] of [
    ["ax-havsvidden-poolhus","gym","https://destination.eckerolinjen.se/sv/havsvidden"],
  ]) {
    const facility=seed.facilities.find(f=>f.id===id);
    const original=facility.sections.find(s=>s.id===id);
    const rule=alandPoolVisitorReviews.find(r=>r.sectionId===id&&r.url===url);
    assert.ok(rule);
    assert.ok(isNordicReviewDestination("ax",facility,original,{facility,section:original},rule,at));
    assert.equal(isNordicReviewDestination("ax",facility,{...original,name:"Some other hotel"},{facility,section:original},rule,at),false);
    assert.equal(isNordicReviewDestination("ax",facility,{...original,website:"https://example.net/some-other-hotel"},{facility,section:original},rule,at),false);
    assert.ok(nordicReviewedArticles("ax",facility,at,true).find(p=>p.url===url&&p.keys.includes(field)));
    const copy=structuredClone(original);
    const proof={url,checkedAt:rule.checkedAt};
    const oldAmenities=structuredClone(copy.amenities);
    assert.ok(recordNordicVisitorFacts(copy,rule,proof));
    assert.equal(copy.amenities[field].available,true);
    assert.deepEqual(copy.amenities[field].source,proof);
    const rest={...copy.amenities};delete rest[field];delete oldAmenities[field];
    assert.deepEqual(rest,oldAmenities);
    // The operator-provided scope must accompany the affirmative filter.
    assert.match(rule.amenityGuidance[field],field==="gym"?/dagsbesökare behöver bekräftas/:/separat/i);
  }
  for(const id of ["ax-brudhall","ax-havsvidden-poolhus"])
    assert.ok(!alandPoolVisitorReviews.some(r=>r.sectionId===id&&r.amenities?.classes&&r.checkedAt>="2027-01-01T03:05:00Z"));
});
