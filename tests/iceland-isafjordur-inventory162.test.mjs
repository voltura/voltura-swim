import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyIsafjordurInventory162 as apply,isafjordurInventory162 as rules} from "../scripts/iceland-isafjordur-inventory162.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T15:00:00Z";
for(const r of rules)test(r.sectionId+" restores exact municipal hot/cold pots without disturbing prior visitor evidence",()=>{
 const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);
 applyNordicVisitorReview("is",initial,initial.sections[0],entry,"2027-01-02T14:55:00Z");
 assert.equal(applyNordicVisitorReview("is",v,s,entry,now),true);
 const preserved=structuredClone(s.amenities);if(["is-sundholl-isafjardar","is-sundlaugin-sudureyri"].includes(r.sectionId)){assert.equal(preserved.divingTower.available,false);delete preserved.divingTower;}assert.deepEqual(preserved,initial.sections[0].amenities);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.pools.slice(0,r.prior.length),initial.sections[0].pools);assert.deepEqual(s.pools.slice(r.prior.length),r.additions);assert.deepEqual(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt});assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("is",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools[0].name="Other"},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:55:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
});
