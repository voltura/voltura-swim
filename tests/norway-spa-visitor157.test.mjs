import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {spaVisitor157,applySpaVisitor157} from "../scripts/norwegian-spa-visitor157.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T13:00:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.facilityId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);
 s.pools=r.pools.map(([name,kind,length])=>({name,...kind&&{kind},...length&&{length}}));return {v,s,entry};}
test("exact adult spa and day package restaurant positives never spill into adjacent bath",()=>{
 for(const r of spaVisitor157){const {v,s,entry}=draft(r),before=structuredClone(v);assert.equal(applySpaVisitor157("no",v,s,entry,at),true);assert.equal(s.amenities.cafe.available,true);before.sections.find(x=>x.id===r.sectionId).amenities.cafe=s.amenities.cafe;assert.deepEqual(v,before);assert.equal(applySpaVisitor157("no",v,s,entry,at),false);}
});
test("reject changed identity and contradictory prior facts",()=>{
 for(const r of spaVisitor157){for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"],[(v,s)=>s.amenities.cafe={available:false},at]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applySpaVisitor157("no",v,s,entry,time),false);assert.deepEqual(s,before);}}
});
test("full static refresh yields exact same adult and package facilities",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of spaVisitor157){const f=actual.facilities.find(x=>x.id===r.facilityId),s=f.sections.find(s=>s.id===r.sectionId);assert.equal(s.amenities.cafe?.available,true,r.sectionId);assert.equal(s.amenities.cafe.source.url,r.url);for(const other of f.sections.filter(x=>x.id!==r.sectionId))assert.notEqual(other.amenities.cafe?.available,true);}
});
