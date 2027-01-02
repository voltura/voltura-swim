import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {periode159,parsePeriodeRows159,reviewedPeriode159,applyPeriode159Receipt,norwegianPeriode159Route} from "../scripts/norwegian-periode159.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:35:00Z");
test("positive public exact date slots distinguish capacity, session duration, owner contradiction and midnight",()=>{
 const heit=periode159[0],fry=periode159[1],svett=periode159[2],date="2027-01-03";
 assert.deepEqual(parsePeriodeRows159(heit,date,[{time:"08:00 - 09:20",capacity:"14 Available places"},{time:"09:30 - 10:50",capacity:"14 Available places"},{time:"11:00 - 12:20",capacity:"0 Available places"},{time:"21:30 - 22:50",capacity:"14 Available places"}]),[570]);
 assert.deepEqual(parsePeriodeRows159(fry,date,[{time:"06:00 - 07:30",capacity:"8 Ledige plasser"},{time:"07:30 - 09:00",capacity:"0 Ledige plasser"}]),[360]);
 assert.deepEqual(parsePeriodeRows159(svett,date,[{time:"22:00 - 00:00",capacity:"8 Ledige plasser"}]),[1320]);
 for(const x of [[{time:"09:30 - 11:00",capacity:"14 Available places"}],[{time:"09:30 - 10:50",capacity:"15 Available places"}],[{time:"09:30 - 10:50",capacity:"Sale"}]])assert.throws(()=>parsePeriodeRows159(heit,date,x));
});
test("only exact shared product dates are added, Heit original entry programme and Svett warm-up explicitly preserved",()=>{
 const d=structuredClone(seed);assert.equal(applyPeriode159Receipt(d,seed,now.toISOString()),true);
 for(const r of periode159){const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0],p=reviewedPeriode159(r);assert.deepEqual(s.hours,p.hours);assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.ok(norwegianPeriode159Route(f,now).matches(f,s));
  const swim=s.hours.filter(g=>g.kind==="swim");assert.ok(swim.every(g=>g.bookingSlots&&g.validFrom===g.validTo&&g.source.url===r.product+"/"+g.validFrom));
  assert.equal(swim.flatMap(g=>g.week.flat()).filter(Boolean).length,r.id==="no-heit-sunde"?43:r.id==="no-fryserie-badehus"?71:58);
  if(r.id==="no-heit-sunde"){assert.equal(s.hours[0].kind,"entry");assert.ok(swim.every(g=>g.week.flat().filter(Boolean).every(s=>s.start>=540&&s.end<=1320)));}
  if(r.id==="no-svett-og-sjo")assert.ok(swim.every(g=>g.notes[0].includes("30 min til opptenning/oppvarming")));
 }
 assert.equal(applyPeriode159Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
});
test("static health confirms upcoming shared booking on maintained routes",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 for(const r of periode159){const row=health.registry.find(x=>x.section===r.id);assert.equal(row.status,"booking",r.id);assert.ok(row.sources.some(x=>x.field==="hours"&&x.url===r.website));assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false,r.id);}
});
