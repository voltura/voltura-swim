import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyFrederik160 as apply,frederik160 as r} from "../scripts/danish-frederik160.mjs";
const now="2027-01-02T14:09:00Z",f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]};
function draft(){const v=structuredClone(f);v.sections[0].pools=[{name:"25 m bassin",kind:"lap",length:25,width:25,temperature:[26.5,26.5]},{name:"Familiebassin",kind:"leisure",temperature:[30,30]},{name:"Wellnessbassin",kind:"leisure",temperature:[33,33]}];return v;}
test("Frederikssund exact fully enrolled infant programme, existing restricted counter-current basin, visitor address, no geometry change",()=>{const v=draft(),s=v.sections[0],before=structuredClone(s);assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);assert.deepEqual(s.pools.slice(0,3),before.pools);assert.deepEqual(s.pools[3],{name:"Modstrømsbassin",kind:"teaching",restricted:true});assert.equal(s.amenities.babysim.available,true);assert.match(s.amenities.babysim.guidance,/fuldt/);assert.equal(s.address,before.address);assert.deepEqual(s.location,before.location);assert(s.visit.notes.includes(r.addressNote));assert.deepEqual(s.hours,before.hours);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].location=[1,2]},now],[v=>{v.sections[0].pools.push({name:"Other"})},now],[()=>{},"2027-01-02T14:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){const n=draft();mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}const n=draft();assert.equal(apply("dk",n,n.sections[0],entry,"2027-03-09T00:00:00Z"),true);assert.equal(n.sections[0].amenities.babysim?.available??null,null);});

import {danishScopedPhysical117Reviews,recordDanishScopedPhysical117} from "../scripts/danish-scoped-physical117.mjs";
import {danishScopedPhysical128Reviews,recordDanishScopedPhysical128} from "../scripts/danish-scoped-physical128.mjs";
test("older scoped reviews still restore cafe and hotTub on exact four-basin inventory only",()=>{
 for(const [rules,record,key] of [[danishScopedPhysical117Reviews,recordDanishScopedPhysical117,"hotTub"],[danishScopedPhysical128Reviews,recordDanishScopedPhysical128,"cafe"]]){
  const rule=rules.find(x=>x.sectionId===r.sectionId),source={url:rule.url,checkedAt:now};
  const v=draft(),s=v.sections[0];assert.equal(apply("dk",v,s,entry,now),true);
  delete s.amenities[key];assert.equal(record(s,rule,source),true);assert.equal(s.amenities[key].available,false);
  for(const mut of [...(key==="cafe"?[s=>{delete s.pools[3].restricted},s=>{s.sources.poolInventory.checkedAt="2027-01-02T03:00:00Z"}]:[]),s=>{s.pools.push({name:"Unproved basin"})}]){
   const copy=structuredClone(s);delete copy.amenities[key];mut(copy);const prior=structuredClone(copy);assert.equal(record(copy,rule,source),false);assert.deepEqual(copy,prior);
  }
 }
});
