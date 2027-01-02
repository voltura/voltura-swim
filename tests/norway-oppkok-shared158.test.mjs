import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {oppkokShared158Specs,reviewedOppkokShared158,applyOppkokShared158Receipt,parseOppkokSharedRows158,oppkokShared158Route} from "../scripts/oppkok-shared-slots158.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:20:00Z");
test("positive public shared options bind exact date, ticket destination, duration and capacity",()=>{
 const base="https://example.test/booking/public",r={max:6,linkHash:createHash("sha256").update(base).digest("hex")},date="2027-01-02",row={label:"Book kl. 15:00 — 6 plasser ledig",text:"15:00–16:30 6 plasser ledig",href:base+"/"+date+"/15:00"};
 assert.deepEqual(parseOppkokSharedRows158(r,date,[row],base),[900]);
 for(const x of [{...row,href:base+"/2027-01-03/15:00"},{...row,text:"15:00–16:30 0 plasser ledig"},{...row,text:"15:00–17:00 6 plasser ledig"},{...row,href:"https://other.test/"}])assert.throws(()=>parseOppkokSharedRows158(r,date,[x],base));
});
test("only exact shared venues gain dated slots, ordinary private-hire programme stays restricted",()=>{
 const d=structuredClone(seed);assert.equal(applyOppkokShared158Receipt(d,seed,now.toISOString()),true);
 for(const r of oppkokShared158Specs){const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];
  assert.equal(s.hours.length,8);assert.deepEqual(s.hours.slice(1),reviewedOppkokShared158(r));assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.ok(s.hours[0].week.every(day=>day.every(x=>x.restricted&&!x.publicBookable)));assert.ok(s.hours.slice(1).every(g=>g.validFrom===g.validTo&&g.bookingSlots));
  assert.equal(s.hours.slice(1).flatMap(g=>g.week.flat()).filter(Boolean).length,r.slug==="drammen"?66:70);
  assert.ok(oppkokShared158Route(f,now).matches(f,s));
 }
 assert.equal(applyOppkokShared158Receipt(d,seed,now.toISOString()),false);validateMarketCatalogue("no",d);
});
test("full static health resolves exact shared booking, not private sauna",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 for(const r of oppkokShared158Specs){assert.equal(health.registry.find(x=>x.section===r.id).status,"booking",r.id);assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false,r.id);}
});
