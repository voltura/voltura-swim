import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyHoersholmWater149,hoersholmWater149 as r} from "../scripts/danish-hoersholm-water149.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T09:20:00Z";
const f=seed.facilities.find(f=>f.id===r.sectionId);
function draft(){const v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
test("club approximate 50 m observation preserves all other pool data",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyHoersholmWater149("dk",v,s,entry,time),true);
 const p=s.pools.find(x=>x.length===50);
 assert.equal(p.temperatureApproximate,27);assert.deepEqual(p.temperatureSource,{url:r.url,checkedAt:r.checkedAt});
 Object.assign(before.pools.find(x=>x.length===50),{temperatureApproximate:27,temperatureSource:p.temperatureSource});before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyHoersholmWater149("dk",v,s,entry,time),false);
 assert.equal(applyHoersholmWater149("dk",v,s,entry,"2027-04-01T10:00:00Z"),true);
 assert.equal(p.temperatureSource,undefined);assert.equal(p.temperatureApproximate,undefined);assert.ok(!s.visit.notes.includes(r.note));
});
test("actual visitor review integrates the new fact, not wrong site or conflicting observations",()=>{
 const {v,s,entry}=draft();applyNordicVisitorReview("dk",v,s,entry,time);
 assert.equal(s.pools.find(p=>p.length===50).temperatureApproximate,27);
 for(const [mut,at,market] of [
 [(v,s)=>s.address="Other",time,"dk"],[(v,s)=>s.pools[0].temperature=[28,28],time,"dk"],
 [(v,s)=>s.pools[1].temperature=[28,28],time,"dk"],[(v,s)=>s.pools.push({name:"New basin",kind:"leisure"}),time,"dk"],
 [()=>{},"2027-01-02T09:00:00Z","dk"],[()=>{},time,"no"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);
  assert.equal(applyHoersholmWater149(market,v,s,entry,at),false);assert.deepEqual(s,before);
 }
});
