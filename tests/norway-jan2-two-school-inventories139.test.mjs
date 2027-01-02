import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {applyTwoSchoolInventories139,twoSchoolInventories139} from "../scripts/norwegian-two-school-inventories139.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8")),at="2027-01-02T08:00:00Z";
function specimen(r){
 const fseed=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:fseed,section:fseed.sections[0]};
 const f=structuredClone(fseed),s=f.sections[0];s.pools=structuredClone(r.prior);
 s.sources.poolMeasurements={url:r.independent.url,checkedAt:r.independent.checkedAt};s.amenities.hotTub={available:null};
 return {f,s,entry};
}
for(const r of twoSchoolInventories139)test("exact school pool standalone scope "+r.sectionId,()=>{
 const {f,s,entry}=specimen(r),prior=structuredClone(s);
 assert.equal(applyTwoSchoolInventories139("no",f,s,entry,at),true);assert.equal(s.amenities.hotTub.available,false);
 assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.closure,prior.closure);assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.sources,prior.sources);
 for(const k of Object.keys(prior.amenities))if(k!=="hotTub")assert.deepEqual(s.amenities[k],prior.amenities[k]);
 assert.equal(applyTwoSchoolInventories139("no",f,s,entry,at),false);
 for(const patch of [s=>s.pools.push({kind:"leisure",name:"Other"}),s=>s.location=[0,0],s=>s.sources.poolMeasurements.checkedAt=at,s=>s.amenities.hotTub={available:true}]){
  let {f,s,entry}=specimen(r);patch(s);const saved=structuredClone(s);assert.equal(applyTwoSchoolInventories139("no",f,s,entry,at),false);assert.deepEqual(s,saved);
 }
});
