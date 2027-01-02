import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAnkerskogenTherapy141,ankerskogenTherapy141 as r,ankerskogenTower141} from "../scripts/norwegian-ankerskogen-tower141.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T09:00:00Z",f=seed.facilities.find(x=>x.id===ankerskogenTower141.sectionId),entry={facility:f,section:f.sections[0]};
test("Add distinct active named therapy basin only; course range is a dated note, not a general temperature",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyAnkerskogenTherapy141("no",v,s,entry,at),true);
 assert.deepEqual(s.pools,[...before.pools,{name:"Terapibassenget",kind:"leisure"}]);
 assert.equal(s.pools[1].temperature,undefined);assert.equal(s.pools[1].temperatureRangeApproximate,undefined);
 assert.ok(s.visit.notes.includes(r.note));assert.match(r.note,/ikke bekreftet ordinær vanntemperatur/);
 assert.equal(s.pools.some(p=>p.name==="Varmebassenget"),false);
 before.pools=s.pools;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyAnkerskogenTherapy141("no",v,s,entry,at),false);
 for(const [mutate,time] of [[(v,s)=>{s.pools[0].length=50;},at],[(v,s)=>{s.pools.push({name:"Terapibassenget",length:9});},at],[(v,s)=>{s.sources.poolMeasurements.checkedAt=at;},at],[(v,s)=>{s.address="Other address";},at],[()=>{},"2027-01-02T05:00:00Z"],[()=>{},"2027-04-01T10:00:00Z"]]){
 const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);
 assert.equal(applyAnkerskogenTherapy141("no",v,s,entry,time),false);assert.deepEqual(before,s);
 }
});
test("whole static review applies the separately active named therapy basin without unverified temperatures",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===ankerskogenTower141.sectionId).sections[0];assert.deepEqual(s.pools,[{name:"Treningsbasseng",kind:"lap",length:25,lanes:5},r.pool]);assert.ok(s.visit.notes.includes(r.note));
});
