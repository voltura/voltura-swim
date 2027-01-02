import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyKlaustur162 as apply,klaustur162 as r} from "../scripts/iceland-klaustur162.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T14:50:00Z",f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Kirkjubæjarklaustur identifies adult hot pot only and bounded no tower, preserving separate repair notice and public hours",()=>{
 const v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);
 const notice={url:r.repair.url,from:"2026-12-16",ongoing:true,text:"Samkvæmt tilkynningu 16. desember er heiti potturinn í viðgerð vegna bilunar í hreinsibúnaði. Ekki var gert ráð fyrir að potturinn opnaði fyrir áramót. Nákvæm opnunardagsetning er óstaðfest."};s.notices=[notice];initial.sections[0].notices=[structuredClone(notice)];
 applyNordicVisitorReview("is",initial,initial.sections[0],entry,"2027-01-02T14:45:00Z");
 assert.equal(applyNordicVisitorReview("is",v,s,entry,now),true);
 assert.equal(s.amenities.divingTower.available,false);
 const preserved=structuredClone(s.amenities);delete preserved.divingTower;assert.deepEqual(preserved,initial.sections[0].amenities);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.notices,[notice]);assert.deepEqual(s.closure,initial.sections[0].closure);
 assert.deepEqual(s.pools.slice(0,2),initial.sections[0].pools);assert.deepEqual(s.pools[2],{name:"Heitur pottur fyrir fullorðna",kind:"leisure"});assert.equal(s.pools.length,3);assert.deepEqual(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt});assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("is",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools[0].name="Other"},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:45:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
 const n=structuredClone(f);n.sections[0].amenities.divingTower={available:true,source:{url:"https://example.com",checkedAt:now}};assert.equal(apply("is",n,n.sections[0],entry,now),true);assert.equal(n.sections[0].amenities.divingTower.available,true);
});
