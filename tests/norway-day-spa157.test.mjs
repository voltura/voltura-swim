import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {daySpa157,applyDaySpa157Receipt,norwegianDaySpa157Route,parseDaySpa157} from "../scripts/norwegian-day-spa157.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:00:00Z");
test("reviewed receipt publishes exact public bookable named packages, not walk-in hours",()=>{
 const d=structuredClone(seed);
 assert.equal(applyDaySpa157Receipt(d,seed,now.toISOString()),true);
 for(const r of daySpa157){const f=d.facilities.find(x=>x.id===r.id),s=f.sections[0],route=norwegianDaySpa157Route(f,now);assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"bookingRequired");assert.equal(s.hours.length,2);assert.equal(s.sources.hours.url,r.url);assert.equal(s.sources.hours.checkedAt,r.reviewedAt);assert.equal(route.matches(f,s),true);assert.ok(s.hours.every(g=>g.facilityOnly&&g.week.length===7&&g.week.every(day=>day.every(x=>x.restricted&&x.publicBookable))));assert.ok(s.hours.every(g=>g.bookingSlots===undefined&&g.weeklyBookingSlots===undefined));}
 assert.equal(applyDaySpa157Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
});
test("refuse unrelated identities, expired observation, changed existing programme, and fabricated source",()=>{
 const d=structuredClone(seed);assert.equal(applyDaySpa157Receipt(d,seed,"2027-01-02T17:00:00Z"),false);
 const x=structuredClone(seed);for(const r of daySpa157)x.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applyDaySpa157Receipt(x,seed,now.toISOString()),false);
 for(const r of daySpa157){const f=structuredClone(seed.facilities.find(x=>x.id===r.id)),s=f.sections[0],rt=norwegianDaySpa157Route(f,now);assert.equal(rt.matches(f,s),true);s.hours=[{label:"Different"}];assert.equal(rt.matches(f,s),false);assert.equal(norwegianDaySpa157Route(f,new Date("2027-02-01T10:00:00Z")),undefined);assert.throws(()=>parseDaySpa157(r,"<html><title>Other</title></html>",{url:r.url,checkedAt:now.toISOString()},r.id));}
});
test("full catalogue refresh yields booking result with maintained route and leaves other venues untouched",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const health=await collectionHealth(actual,now);
 for(const r of daySpa157){
  const f=actual.facilities.find(x=>x.id===r.id),s=f.sections[0];assert.equal(s.hours.length,2,r.id);
  const rec=health.registry.find(x=>x.section===r.id);assert.equal(rec.status,"booking",r.id);assert.ok(rec.sources.some(x=>x.field==="hours"&&x.url===r.url),r.id);assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false,r.id);
 }
});
