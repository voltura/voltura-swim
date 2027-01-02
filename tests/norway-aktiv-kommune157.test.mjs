import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {aktivKommune157,applyAktivKommune157} from "../scripts/norwegian-aktiv-kommune157.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T13:00:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);
 if(r.pools)s.pools=r.pools.map(([name,kind,length])=>({name,...kind&&{kind},...length&&{length}}));
 if(r.lift)s.amenities.accessible={available:true,source:{url:r.lift.priorUrl,checkedAt:"2027-01-02T12:17:52.000Z"},validTo:"2027-06-30",guidance:"Prior reviewed access"};
 return {v,s,entry};
}
test("exact public municipal booking resources add only pinned facts, note and supported access enrichment",()=>{
 for(const r of aktivKommune157){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyAktivKommune157("no",v,s,entry,at),true,r.sectionId);
  for(const [field,fact] of Object.entries(r.facts)){assert.deepEqual(s.amenities[field],{available:fact.available,source:{url:fact.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:fact.guidance});before.amenities[field]=s.amenities[field];}
  if(r.lift){assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,r.lift.url);before.amenities.accessible=s.amenities.accessible;}
  if(r.note){assert.ok(s.visit.notes.includes(r.note));before.visit=s.visit;}
  assert.deepEqual(s,before);assert.equal(applyAktivKommune157("no",v,s,entry,at),false);
 }
});
test("reject altered destination, pool, time; preserve contradictory reviewed facts",()=>{
 for(const r of aktivKommune157){
  for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyAktivKommune157("no",v,s,entry,time),false);assert.deepEqual(s,before);}
  const {v,s,entry}=draft(r);
  for(const [field,fact] of Object.entries(r.facts))s.amenities[field]={available:!fact.available};
  if(r.lift)s.amenities.accessible={available:false,source:{url:r.lift.priorUrl,checkedAt:"2027-01-02T12:17:52.000Z"},validTo:"2027-06-30"};
  applyAktivKommune157("no",v,s,entry,at);
  for(const [field,fact] of Object.entries(r.facts))assert.equal(s.amenities[field].available,!fact.available);
  if(r.lift)assert.equal(s.amenities.accessible.available,false);
 }
});
test("whole static review applies the three new facts and previously known lift access enrichment",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of aktivKommune157){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);
  for(const [field,fact] of Object.entries(r.facts))assert.equal(s.amenities[field]?.available,fact.available,r.sectionId);
  if(r.lift){assert.equal(s.amenities.accessible?.available,true);assert.equal(s.amenities.accessible.source.url,r.lift.url);}
  if(r.note)assert.ok(s.visit.notes.includes(r.note));
 }
});
