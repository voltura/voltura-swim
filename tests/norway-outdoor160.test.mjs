import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {dyrepark160,sorenga160,dyrepark160Closure,sorenga160Programme,parseDyrepark160,parseSorenga160,norwegianOutdoor160Route,applyOutdoor160Receipt} from "../scripts/norwegian-outdoor160.mjs";
import {hoursFor,availability} from "../src/availability.ts";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T14:00:00Z");
test("season closure ends before 2027 May opening and never changes outdoor safety",()=>{
 const r=dyrepark160,c=dyrepark160Closure(),source={url:r.url,checkedAt:now.toISOString()};
 assert.equal(c.from,"2027-01-02");assert.equal(c.to,"2027-04-30");assert.ok(c.text.includes("1. mai–31. august"));
 assert.throws(()=>parseDyrepark160("<title>Wrong venue</title>",source,r.id));
 const d=structuredClone(seed);assert.ok(applyOutdoor160Receipt(d,seed,now.toISOString()));
 const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];assert.equal(s.outdoorStatusRequired,true);assert.equal(s.sources.status.url,r.url);assert.equal(s.hours.length,0);
 assert.equal(availability(f,now,true).kind,"closed");assert.equal(availability(f,new Date("2027-05-01T10:00:00Z"),true).kind,"unconfirmed");
 assert.equal(norwegianOutdoor160Route(f,new Date("2027-05-01T00:00:00Z")),undefined);
});
test("Sørenga general access hours retain outdoor status barrier and winter toilet distinction",()=>{
 const r=sorenga160,source={url:r.url,checkedAt:now.toISOString()},p=sorenga160Programme(source);
 assert.deepEqual(p.hours[0].week.map(a=>[a[0].start,a[0].end]),Array(7).fill([420,1320]));assert.ok(p.hours[0].notes[1].includes("07–16"));
 assert.throws(()=>parseSorenga160("<title>Wrong venue</title>",source,r.id));
 const d=structuredClone(seed);assert.ok(applyOutdoor160Receipt(d,seed,now.toISOString()));const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];
 assert.equal(s.outdoorStatusRequired,true);assert.equal(s.sources.status,undefined);assert.equal(availability(f,now,true).kind,"unconfirmed");
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02","no").map(x=>[x.start,x.end]),[[420,1320]]);
 assert.ok(norwegianOutdoor160Route(f,now).matches(f,s));assert.equal(applyOutdoor160Receipt(d,seed,now.toISOString()),false);validateMarketCatalogue("no",d);
});
test("health resolves explicit seasonal closure but preserves unanswered live outdoor safety",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 assert.equal(health.registry.find(x=>x.section===dyrepark160.id).status,"closed");assert.equal(health.queue.some(x=>x.section===dyrepark160.id&&x.field==="hours"),false);
 assert.equal(health.registry.find(x=>x.section===sorenga160.id).status,"unconfirmed");assert.equal(health.queue.some(x=>x.section===sorenga160.id&&x.field==="hours"),true);
});
