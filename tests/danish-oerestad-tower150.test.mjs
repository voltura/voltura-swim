import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyOerestadTower150,oerestadTower150 as r} from "../scripts/danish-oerestad-tower150.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T09:24:00Z",f=seed.facilities.find(f=>f.id===r.sectionId);
function draft(){const v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
test("finished four-basin swimming hall has a flexible board, not a tower",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 s.amenities.divingTower={available:null,source:{url:r.url,checkedAt:"2026-12-30T08:40:10.287Z"}};
 assert.equal(applyOerestadTower150("dk",v,s,entry,time),true);
 assert.equal(s.amenities.divingTower.available,false);
 assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(before,s);
 assert.equal(applyOerestadTower150("dk",v,s,entry,time),false);
});
test("refuses other programme, venue, source, additional basin and expired evidence",()=>{
 for(const [mut,at,m] of [[(v,s)=>s.pools.push({name:"new",kind:"leisure"}),time,"dk"],[(v,s)=>s.pools[0].lanes=9,time,"dk"],[(v,s)=>s.address="Other",time,"dk"],[(v,s)=>s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:time}},time,"dk"],[()=>{},"2027-01-02T09:00:00Z","dk"],[()=>{},"2027-07-01T00:00:01Z","dk"],[()=>{},time,"no"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyOerestadTower150(m,v,s,entry,at),false);assert.deepEqual(before,s);
 }
});
test("actual visitor review sets scoped fact",()=>{
 const {v,s,entry}=draft();applyNordicVisitorReview("dk",v,s,entry,time);assert.equal(s.amenities.divingTower.available,false);
});
