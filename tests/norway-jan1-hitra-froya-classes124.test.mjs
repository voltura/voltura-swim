import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {recordNordicVisitorFacts,nordicVisitorReviews} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const id="no-hitrahallen-svommebasseng",rule=nordicVisitorReviews.get(id).find(r=>r.courseValidTo==="2027-01-31"),receipt={url:rule.url,checkedAt:rule.checkedAt},at="2027-01-02T00:00:00Z";
const f=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Standing Frøya programme explicitly uses Fillan therapy bath, scope current review only",()=>{
 const venue=f(),s=venue.sections[0];
 const before=structuredClone(s);
 assert.equal(recordNordicVisitorFacts(s,rule,receipt,false,at),true);
 assert.deepEqual(s.amenities.classes,{available:true,source:receipt,validTo:"2027-01-31",guidance:rule.amenityGuidance.classes});
 assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.pools,before.pools);
 assert.ok(!s.amenities.classes.guidance.includes("50 kr"));
});
test("Exact expiry, source, scope, and independent existing decision cannot be overwritten",()=>{
 const expired=f().sections[0];assert.equal(recordNordicVisitorFacts(expired,rule,receipt,false,rule.until),false);
 const other=f().sections[0];other.address="Fv714 1352, 7240 Hitra";assert.equal(recordNordicVisitorFacts(other,rule,receipt),false);
 const wrong=f().sections[0];assert.equal(recordNordicVisitorFacts(wrong,{...rule,digest:"bad"},receipt),false);
 const prior=f().sections[0];prior.amenities.classes={available:false,source:{url:"https://hitrahallen.com/other",checkedAt:"2027-01-01T22:00:00Z"}};
 const before=structuredClone(prior);assert.equal(recordNordicVisitorFacts(prior,rule,receipt),false);assert.deepEqual(prior,before);
});
