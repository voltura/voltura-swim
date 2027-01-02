import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {applyLillestromInventory139,lillestromInventory139} from "../scripts/norwegian-lillestrom-inventory139.mjs";
import {lillestromVenue,lillestromProgramme} from "../scripts/norwegian-lillestrom-folkebad.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:00:00Z";
function specimen(key){
 const r=lillestromInventory139[key],owner=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:owner,section:owner.sections[0]};
 const f=structuredClone(owner),s=f.sections[0],existingProgramme=lillestromProgramme(key,"2027-01-01T05:15:29.202Z");
 s.pools=[structuredClone(r.prior)];
 s.visit={notes:["Existing visitor information"],links:[]};s.hours=existingProgramme.hours;s.exceptions=existingProgramme.exceptions;
 s.sources.hours=existingProgramme.source;s.sources.hoursSupplement=existingProgramme.supplement;
 s.amenities.hotTub={available:null};
 return {r,f,s,entry};
}
for(const key of ["d","m"])test("exact Lillestrøm inventory and production hours guard "+key,()=>{
 const {r,f,s,entry}=specimen(key),before=structuredClone(s);
 assert.equal(lillestromVenue("no",f,s),key);
 assert.equal(applyLillestromInventory139("no",f,s,entry,at),true);
 assert.deepEqual(s.pools,[{...r.prior,width:r.width,depth:r.depth}]);
 assert.equal(s.amenities.hotTub.available,false);
 assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 assert.equal(lillestromVenue("no",f,s),key);
 assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.exceptions,before.exceptions);
 assert.deepEqual(s.sources.hours,before.sources.hours);
 assert.deepEqual(s.sources.hoursSupplement,before.sources.hoursSupplement);
 assert.deepEqual(s.visit.notes,before.visit.notes);
 assert.deepEqual(s.location,before.location);assert.equal(s.address,before.address);
 assert.equal(applyLillestromInventory139("no",f,s,entry,at),false);
 s.sources.poolMeasurements.checkedAt="2027-01-02T04:16:28Z";
 assert.equal(lillestromVenue("no",f,s),undefined);
});
for(const key of ["d","m"])test("reject wrong/changed Lillestrøm proof "+key,()=>{
 for(const patch of [
  s=>s.location=[0,0],s=>s.pools[0].length=29,s=>s.pools.push({name:"Other",kind:"leisure"}),s=>s.sources.poolMeasurements={url:"https://other.invalid",checkedAt:at},
 ]){
  const {f,s,entry}=specimen(key);patch(s);const saved=structuredClone(s);
  assert.equal(applyLillestromInventory139("no",f,s,entry,at),false);assert.deepEqual(s,saved);
 }
 const {f,s,entry}=specimen(key);s.amenities.hotTub={available:true,source:{url:"https://other.invalid",checkedAt:at}};
 const prior=structuredClone(s.amenities.hotTub);assert.equal(applyLillestromInventory139("no",f,s,entry,at),true);assert.deepEqual(s.amenities.hotTub,prior);
});
