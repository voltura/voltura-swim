import test from "node:test";import assert from "node:assert/strict";
import dk from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import is from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyBounded163 as apply,bounded163 as rules} from "../scripts/nordic-bounded-physical163.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T15:10:00Z",before="2027-01-02T15:09:59Z";
for(const r of rules)test(r.sectionId+" exact bounded physical facts preserve prior answers",()=>{
 const seed=r.market==="dk"?dk:is,f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);
 applyNordicVisitorReview(r.market,initial,initial.sections[0],entry,before);
 assert.equal(applyNordicVisitorReview(r.market,v,s,entry,now),true);
 const fields=Object.keys(r.fields),actual=structuredClone(s.amenities),prior=structuredClone(initial.sections[0].amenities);
 for(const field of fields){assert.equal(actual[field].available,r.fields[field].available);assert.equal(actual[field].source.url,r.url);assert.equal(actual[field].validTo,r.validTo);delete actual[field];delete prior[field];}
 assert.deepEqual(actual,prior);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);assert.deepEqual(s.pools,initial.sections[0].pools);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply(r.market,v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools.push({name:"Other"})},now],[v=>{v.sections[0].sources.facts={url:"https://example.com",checkedAt:now}},now],[()=>{},before],[()=>{},r.validTo+"T22:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply(r.market,n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
 const n=structuredClone(f),key=fields[0];n.sections[0].amenities[key]={available:!r.fields[key].available,source:{url:"https://example.com",checkedAt:now}};apply(r.market,n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities[key].available,!r.fields[key].available);
});
