import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyHaarby162 as apply,haarby162 as r} from "../scripts/danish-haarby162.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T14:55:00Z",f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Haarby owner exact three basin inventory preserves previously sourced amenities and main pool measurements",()=>{
 const v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);
 applyNordicVisitorReview("dk",initial,initial.sections[0],entry,"2027-01-02T14:51:00Z");
 assert.equal(applyNordicVisitorReview("dk",v,s,entry,now),true);
 assert.deepEqual(s.amenities,initial.sections[0].amenities);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.pools[0],{...initial.sections[0].pools[0],depth:[1.2,1.8]});
 const source={url:r.url,checkedAt:r.checkedAt};
 assert.deepEqual(s.pools.slice(1),[{name:"Børnebassin",kind:"leisure",length:8,width:6,depth:[0.8,1.05],temperature:[31,31],temperatureSource:source},{name:"Varmtvandsbassin",kind:"teaching",length:6,width:4,depth:[1.3,1.3],temperature:[34,34],temperatureSource:source}]);assert.deepEqual(s.sources.poolInventory,source);
 assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("dk",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools[0].name="Other"},now],[v=>{v.sections[0].sources.poolInventory={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:51:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
 const n=structuredClone(f);n.sections[0].pools[0].depth=[1,2];assert.equal(apply("dk",n,n.sections[0],entry,now),true);assert.deepEqual(n.sections[0].pools[0].depth,[1,2]);
});
