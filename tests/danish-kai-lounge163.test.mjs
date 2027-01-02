import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyKaiLounge163 as apply,kaiLounge163 as rules} from "../scripts/danish-kai-lounge163.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T15:17:00Z",before="2027-01-02T15:16:59Z",f=seed.facilities.find(f=>f.id===rules[0].facilityId);
for(const r of rules)test(r.sectionId+" shares dry entrance lounge without changing the wellness sibling",()=>{
 const i=f.sections.findIndex(s=>s.id===r.sectionId),entry={facility:f,section:f.sections[i]},v=structuredClone(f),s=v.sections[i],initial=structuredClone(f);
 applyNordicVisitorReview("dk",initial,initial.sections[i],entry,before);
 assert.equal(applyNordicVisitorReview("dk",v,s,entry,now),true);
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.source.url,r.url);assert.equal(s.amenities.relaxArea.guidance,r.guidance);
 const actual=structuredClone(v);delete actual.sections[i].amenities.relaxArea;assert.deepEqual(actual,initial);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("dk",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[i].location=[1,2]},now],[v=>{v.sections.push({id:"wrong"})},now],[v=>{v.sections[i].pools.push({name:"Other"})},now],[v=>{v.sections[i].amenities.relaxArea={available:false,source:{url:"https://example.com",checkedAt:now}}},now],[()=>{},before],[()=>{},"2027-06-30T22:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[i],entry,time),false);assert.deepEqual(n,original);}
});
test("Separate wellness section is unchanged",()=>{const v=structuredClone(f),s=v.sections[2];assert.equal(apply("dk",v,s,{facility:f,section:f.sections[2]},now),false);assert.deepEqual(v,f);});
