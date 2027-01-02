import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNordicContactReview} from "../scripts/nordic-reviewed-contacts.mjs";
import {norwegianContactReviews} from "../scripts/norwegian-contact-reviews.mjs";

const at="2027-01-02T05:30:00Z";
test("Recent exact ordinary municipal and separate booked sauna visitor contacts preserve scope",()=>{
 for(const id of ["no-kyrksaeterora-svommehall","no-skuret-sauna"]){
  const review=norwegianContactReviews[id];
  const f=seed.facilities.find(x=>x.id===(review.facilityId??id));
  const section=f.sections.find(x=>x.id===id);
  const entry={facility:f,section},candidate=structuredClone(section);
  assert.equal(applyNordicContactReview("no",f,candidate,entry,"2026-12-31T22:00:00Z"),false);
  assert.equal(applyNordicContactReview("no",f,{...candidate,address:"Wrong address"},entry,at),false);
  assert.equal(applyNordicContactReview("no",f,candidate,entry,at),true);
  assert.equal(candidate.contact.email,review.email);
  assert.equal(candidate.contact.emailSource,review.url);
  if(review.phone)assert.equal(candidate.contact.phone,review.phone);
  else assert.equal(candidate.contact.phone,undefined);
  assert.equal(candidate.sources.contact.checkedAt,review.checkedAt);
  assert.equal(applyNordicContactReview("no",f,candidate,entry,at),false);
  const retained=structuredClone(section);
  retained.contact={email:"existing@example.org",emailSource:"https://example.org/"};
  applyNordicContactReview("no",f,retained,entry,at);
  assert.equal(retained.contact.email,"existing@example.org");
 }
 const f=seed.facilities.find(x=>x.id==="no-sandviken-sjobad");
 const shore=f.sections.find(x=>x.id===f.id),candidate=structuredClone(shore);
 assert.equal(applyNordicContactReview("no",f,candidate,{facility:f,section:shore},at),false);
 assert.equal(candidate.contact,undefined);
});
