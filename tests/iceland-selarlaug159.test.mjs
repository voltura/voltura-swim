import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySelarlaug159 as apply,selarlaug159 as r} from "../scripts/iceland-selarlaug159.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T13:32:00Z";
function live(){const v=structuredClone(f);v.sections[0].pools=[{name:"Sundlaug",length:12.5,width:6}];return v;}
test("Selárlaug documented low-edge pool and child area, no separate unproved basin",()=>{
 const v=live(),s=v.sections[0],expected=structuredClone(s);
 assert.equal(apply("is",v,s,entry,now),true);assert.equal(apply("is",v,s,entry,now),false);
 expected.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-31",guidance:r.guidance};
 assert.deepEqual(s,expected);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 for(const [mut,time] of [[v=>{v.name="Wrong";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[v=>{v.sections[0].amenities.divingTower={available:true,source:{url:r.url,checkedAt:now}};},now],[()=>{},"2027-01-02T13:30:00Z"],[()=>{},"2027-06-01T00:00:00Z"]]){
 const n=live();mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
});
