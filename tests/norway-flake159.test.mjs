import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {flake159,parseFlakeTimetable159,verifyFlakeOperator159,applyFlake159Receipt,reviewedFlake159,norwegianFlake159Route} from "../scripts/norwegian-flake-slots159.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:43:00Z");
const row=(i,type,from,to,available=true)=>({timeslotId:`00000000-0000-0000-0000-${String(i).padStart(12,"0")}`,type,from,to,unavailable:!available,capacity:10,capacityLeft:available?2:0,price:{initial:200,type:type==="DROPIN"?"per-person":"step"},tags:[]});
test("public Flake timetable accepts individual positive rows and rejects private, sold out or inconsistent data",()=>{
 const r=flake159[0],date="2027-01-03",data=[row(1,"DROPIN","08:00","09:30"),row(2,"PRIVATE","08:00","09:30"),row(3,"DROPIN","09:30","11:00",false),row(4,"DROPIN","11:00","12:30")];
 assert.deepEqual(parseFlakeTimetable159(r,date,data),[480,660]);
 for(const x of [[{...data[0],price:{initial:200,type:"fixed"}}],[{...data[0],tags:["members-only"]}],[{...data[0],unavailable:true}],[{...data[0],to:"10:30"}],[data[0],data[0]]])assert.throws(()=>parseFlakeTimetable159(r,date,x));
 assert.throws(()=>verifyFlakeOperator159(r,"<title>Different</title>",date));
 const k=flake159[2],d={...row(5,"DROPIN","21:00","22:30"),capacity:6},p={...row(6,"PRIVATE","21:00","22:30"),capacity:1,capacityLeft:1,price:{initial:990,type:"fixed"}};
 const late={...row(7,"DROPIN","22:30","23:55"),capacity:6};
 assert.deepEqual(parseFlakeTimetable159(k,date,[d,p,late]),[1260,1350]);
 assert.throws(()=>parseFlakeTimetable159(k,date,[{...late,to:"23:50"}]));
 assert.throws(()=>parseFlakeTimetable159(k,date,[{...p,capacity:6}]));
});
test("only exact public venue dated positive inventory is added, no private hire or ordinary weekly inference",()=>{
 const d=structuredClone(seed);assert.equal(applyFlake159Receipt(d,seed,now.toISOString()),true);
 for(const r of flake159){const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];
  assert.deepEqual(s.hours,reviewedFlake159(r));assert.equal(s.hours.length,7);assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.equal(s.hours.flatMap(g=>g.week.flat()).filter(Boolean).length,r.id==="no-kjole-haet"?63:r.id==="no-sus-sauna-vestnes"?70:77);
  assert.ok(s.hours.every(g=>g.validFrom===g.validTo&&g.bookingSlots&&g.source.url.includes("?date="+g.validFrom)));
  assert.ok(norwegianFlake159Route(f,now).matches(f,s));
 }
 assert.equal(applyFlake159Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);for(const r of flake159)wrong.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applyFlake159Receipt(wrong,seed,now.toISOString()),false);
});
test("full static health resolves all exact bookable public sauna calendars with maintained route",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 for(const r of flake159){
  const row=health.registry.find(x=>x.section===r.id);assert.equal(row.status,"booking",r.id);assert.ok(row.sources.some(x=>x.field==="hours"&&x.url===(r.ownerUrl??r.website)));assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false);
 }
});
