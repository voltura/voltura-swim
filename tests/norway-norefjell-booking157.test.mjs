import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {booking157At,parseNorefjellSessions,norefjellBookingItem,reviewedNorefjellSlots157,isNorefjellSlot157,verifyNorefjellBookingProduct} from "../scripts/norwegian-norefjell-booking157.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {applyNorefjellBooking157Receipt,norefjellSpaProgrammes,refreshNorefjellSpa} from "../scripts/norwegian-norefjell-boseter.mjs";
const now=new Date("2027-01-02T13:00:00Z");
const get=d=>d.facilities.find(f=>f.id==="no-norefjell-velvaere-spa");
const row=(id,start,end,valid=true)=>({id:id.toString(16).padStart(24,"0"),room_id:"662268be94a9bf7d870c0ec7",room:{id:"662268be94a9bf7d870c0ec7",name:"Wellness Spa"},start_time:"2027-01-02T"+start+":00+01:00",end_time:"2027-01-02T"+end+":00+01:00",duration:120,is_valid:valid,is_bookable:valid,quantity_available:valid?1:0,remaining_capacity:valid?1:0,currency:"NOK",price:39900});
test("public positive adult slots are dated, do not include started or sold-out sessions, reject wrong pool, missing days and duplicate slots",()=>{
 const input={data:[row(1,"12:00","14:00"),row(2,"14:00","16:00"),row(3,"16:00","18:00",false),row(4,"18:00","20:00")]};
 const v=parseNorefjellSessions(input,"2027-01-02","2027-01-02",booking157At);
 assert.equal(v.length,1);assert.equal(v[0].bookingSlots,true);assert.ok(isNorefjellSlot157(v[0]));
 assert.deepEqual(v[0].week[5].map(x=>[x.start,x.end]),[[840,960],[1080,1200]]);
 assert.equal(reviewedNorefjellSlots157().flatMap(g=>g.week.flat()).filter(Boolean).length,28);
 for(const bad of [{data:[{...input.data[1],room_id:"other"}]},{data:[input.data[1],input.data[1]]},{data:[]}]){
  assert.throws(()=>parseNorefjellSessions(bad,"2027-01-02","2027-01-02",booking157At));
 }
 assert.throws(()=>parseNorefjellSessions(input,"2027-01-02","2027-01-03",booking157At));
 assert.throws(()=>verifyNorefjellBookingProduct("<p>other</p>","<h1>other</h1>"));
});
test("static receipt preserves original restricted spa programme and Bøseter facts, renews exact source, never adopts wrong identity",()=>{
 const d=structuredClone(seed),f=get(d),bathBefore=structuredClone(f.sections[1]);
 assert.equal(applyNorefjellBooking157Receipt(d,seed,now.toISOString()),true);
 const [s,b]=f.sections;
 assert.deepEqual(s.hours.filter(g=>!isNorefjellSlot157(g)),norefjellSpaProgrammes(s.sources.hours));
 assert.equal(s.hours.filter(isNorefjellSlot157).length,7);assert.equal(s.sources.booking.url,norefjellBookingItem);
 assert.equal(s.reservationOnly,true);assert.equal(b.hours[0].source.checkedAt,booking157At);
 for(const k of ["pools","amenities","visit","admission"])assert.deepEqual(b[k],bathBefore[k]);
 assert.equal(applyNorefjellBooking157Receipt(d,seed,now.toISOString()),false);
 const wrong=structuredClone(seed);get(wrong).sections[0].address="Other";assert.equal(applyNorefjellBooking157Receipt(wrong,seed,now.toISOString()),false);
 assert.equal(applyNorefjellBooking157Receipt(structuredClone(seed),seed,"2027-01-02T18:00:00Z"),false);
 validateMarketCatalogue("no",d);
});
test("full static health has resolved adult booking and ordinary family timetable with future registered routes",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const health=await collectionHealth(actual,now),[s,b]=get(actual).sections;
 assert.equal(s.hours.filter(isNorefjellSlot157).length,7);assert.equal(b.hours[0].source.checkedAt,booking157At);
 assert.equal(health.registry.find(x=>x.section===s.id).status,"booking");
 assert.equal(health.queue.some(x=>x.section===s.id&&x.field==="hours"),false);
 assert.equal(health.queue.some(x=>x.section===b.id&&x.field==="hours"),false);
 const routes=[];await refreshNorefjellSpa({candidate:actual,reviewedSeed:seed,checkedAt:now.toISOString(),plan:(...r)=>routes.push(r)});
 assert.ok(routes.some(r=>r[3]===norefjellBookingItem));
});
