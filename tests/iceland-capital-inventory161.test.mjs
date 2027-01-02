import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyCapitalInventory161 as apply,capitalInventory161 as records} from "../scripts/iceland-capital-inventory161.mjs";
const now="2027-01-02T14:25:00Z";
for(const r of records)test(r.sectionId+" exact independent pool inventory preserves previously verified facts and omits invented temperatures",()=>{
 const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},draft=()=>{const v=structuredClone(f);v.sections[0].sources.facts.url=r.fact;return v;},v=draft(),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("is",v,s,entry,now),true);assert.equal(apply("is",v,s,entry,now),false);assert.deepEqual(s.pools.slice(0,3),before.pools);assert.deepEqual(s.pools.slice(3),r.additions);assert(s.pools.slice(3).every(p=>p.temperature===undefined&&p.length===undefined));assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt});assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools[0].name="Other"},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:05:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=draft();mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
});
