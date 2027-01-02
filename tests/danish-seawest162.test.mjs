import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySeawest162 as apply,seawest162 as r} from "../scripts/danish-seawest162.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T14:45:00Z",f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Seawest preserves wave/children's pools and existing three-spa amenity evidence while documenting the three distinct baths",()=>{
 const v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);applyNordicVisitorReview("dk",initial,initial.sections[0],entry,"2027-01-02T14:40:00Z");
 assert.equal(applyNordicVisitorReview("dk",v,s,entry,now),true);
 assert.deepEqual(s.amenities,initial.sections[0].amenities);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.pools.slice(0,2),initial.sections[0].pools);
 assert.deepEqual(s.pools.slice(2),[1,2,3].map(n=>({name:"Spabad "+n,kind:"leisure"})));assert.deepEqual(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt});assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("dk",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools[0].name="Other"},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:40:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
});
