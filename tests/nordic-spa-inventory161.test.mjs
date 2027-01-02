import test from "node:test";import assert from "node:assert/strict";
import dk from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import is from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySpaInventory161 as apply,spaInventory161 as rules} from "../scripts/nordic-spa-inventory161.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T14:40:00Z";
for(const r of rules)test(r.sectionId+" restores exact existing spa inventory after earlier source-scoped visitor reviews",()=>{
 const seed=r.market==="dk"?dk:is,f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0];
 const initial=structuredClone(f);if(r.sectionId==="dk-rox"){s.reservationOnly=true;initial.sections[0].reservationOnly=true;}applyNordicVisitorReview(r.market,initial,initial.sections[0],entry,"2027-01-02T14:30:00Z");
 assert.equal(applyNordicVisitorReview(r.market,v,s,entry,now),true);
 assert.deepEqual(s.pools,r.additions);assert.deepEqual(s.amenities,initial.sections[0].amenities);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt});assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply(r.market,v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools=[{name:"Other"}]},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:30:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply(r.market,n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
});
