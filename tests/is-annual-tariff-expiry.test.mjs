import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {retireIcelandAnnualAdmission} from "../scripts/iceland-annual-tariff-expiry.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {admissionVisible} from "../src/model.ts";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const before="2026-12-31T23:59:59.999Z",after="2027-01-01T00:00:00Z",retry="2027-01-01T00:46:00Z";
const ids=["is-sundlaug-bolungarvikur","is-sundlaugin-a-hvammstanga","is-sundlaugin-hellu","is-sundlaugin-laugalandi"];
function fixture(id) {
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];
 const rule=nordicTicketReviews.get(id).find(r=>r.from===after&&r.previous);
 s.admission=[{...rule.previous,checkedAt:"2026-12-31T14:00:00Z"}];
 return {f,s,rule,candidate:{...catalogue,cardThumbnails:undefined,facilities:[f]}};
}
test("Exact four annual predecessors are visible until Icelandic midnight only",()=>{
 for(const id of ids){
  const {f,s,rule,candidate}=fixture(id),prior=structuredClone(s);
  assert.ok(admissionVisible(s.admission[0],new Date(before)));
  assert.ok(admissionVisible(s.admission[0],new Date(after))); // TTL alone is insufficient.
  assert.equal(retireIcelandAnnualAdmission(candidate,before),false);
  assert.deepEqual(s,prior);
  assert.equal(retireIcelandAnnualAdmission(candidate,after),true,id);
  assert.equal(s.admission.length,0);
  assert.deepEqual({...s,admission:prior.admission},prior);
  assert.equal(retireIcelandAnnualAdmission(candidate,retry),false);
  validateMarketCatalogue("is",candidate);
  // A fresh exact destination's successor may fill an empty admission
  // after removal. The scheduled parser still owns proof validation.
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:retry},true),true);
  assert.equal(retireIcelandAnnualAdmission(candidate,retry),false);
  assert.deepEqual(s.admission,[{url:rule.url,checkedAt:retry,...rule.offer}]);
  for(const transform of [
   x=>{x.sections[0].admission[0].prices=["Independent price"];},
   x=>{x.sections[0].admission[0].url="https://example.org/independent";},
   x=>{x.sections[0].admission.push({...x.sections[0].admission[0],url:"https://example.org/sibling"});},
   x=>{x.sections[0].name="Wrong venue";},
   x=>{x.sections[0].website="https://example.org/unrelated";},
   x=>{x.sections[0].admission[0].checkedAt="2027-01-01T00:01:00Z";},
  ]){
   const wrong=structuredClone(f);wrong.sections[0].admission=structuredClone(prior.admission);transform(wrong);
   const other={...candidate,facilities:[wrong]},old=structuredClone(other);
   assert.equal(retireIcelandAnnualAdmission(other,retry),false,id);
   assert.deepEqual(other,old);
  }
  assert.equal(retireIcelandAnnualAdmission({...candidate,market:"ax"},retry),false);
 }
});
test("A failed midnight fetch retires stale sole offer, seed merge cannot revive it, and Bolungarvík retries",async()=>{
 const entries=ids.map(fixture),base={...catalogue,cardThumbnails:undefined,facilities:entries.map(x=>x.f)};
 const opts={reviewedSeed:base,now:new Date(after),report:()=>{},canStartSource:()=>false,download:async()=>{throw Error("Unavailable");}};
 const n=await refreshNordicCatalogue(base,opts);
 for(const f of n.facilities)assert.deepEqual(f.sections[0].admission,[]);
 const n2=await refreshNordicCatalogue(n,{...opts,now:new Date(retry)});
 for(const f of n2.facilities)assert.deepEqual(f.sections[0].admission,[]);
 const b=n2.facilities.find(f=>f.id===ids[0]);
 assert.ok(nordicReviewedArticles("is",b,retry).some(p=>p.keys.includes("admission")&&p.rules.some(r=>r.from===after)));
 const wrong={...b,name:"Wrong venue"};
 assert.ok(!nordicReviewedArticles("is",wrong,retry).some(p=>p.rules.some(r=>r.from===after)));
 assert.ok(!nordicReviewedArticles("is",b,before).some(p=>p.rules.some(r=>r.from===after)));
});
