import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicTicketReviews,recordNordicTicket,applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const id="no-aquarama",at="2027-01-02T01:00:00Z";
const f=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const r=nordicTicketReviews.get(id).find(r=>r.checkedAt==="2027-01-01T22:47:12.286Z"),old=nordicTicketReviews.get(id).find(r=>r.until==="2027-01-01T22:47:12.286Z");
test("Current Aquarama ordinary admission replaces only exact old scope and does not mislabel separate products",()=>{
 const facility=f(),s=facility.sections[0],entry={facility,section:s};s.admission=[structuredClone(r.previous)];
 const before=structuredClone(s);
 assert.equal(applyNordicTicketReview("no",facility,s,entry,"2027-01-01T22:47:12.285Z"),false);assert.deepEqual(s,before);
 assert.ok(applyNordicTicketReview("no",facility,s,entry,at));
 before.admission=[{url:r.url,checkedAt:r.checkedAt,...r.offer}];assert.deepEqual(s,before);
 assert.match(s.admission[0].prices.join(" "),/269.*236.*105.*944.*225/u);
 assert.match(s.admission[0].terms.join(" "),/minst én voksen og ett barn.*sju dager/u);
 assert.ok(!nordicReviewedArticles("no",facility,at,true).some(p=>p.rules.includes(old)));
 const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(r));assert.ok(page);
 const exact=structuredClone(s);assert.throws(()=>applyNordicReviewedArticle(page,s,"<head><title>Changed price</title></head><main><h1>Changed price</h1></main>",at));assert.deepEqual(s,exact);
 for(const previous of r.previousAlternatives){const copy=f().sections[0];copy.admission=[structuredClone(previous)];assert.ok(recordNordicTicket(copy,r,{url:r.url,checkedAt:r.checkedAt}));}
 const other=f().sections[0];other.admission=[{url:"https://example.test/independent",checkedAt:at,title:"Independent",scope:"Separate",prices:["200 kr"],terms:[]}];const independent=structuredClone(other);assert.equal(recordNordicTicket(other,r,{url:r.url,checkedAt:r.checkedAt}),false);assert.deepEqual(other,independent);
});
