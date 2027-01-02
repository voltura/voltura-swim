import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {britannia160,britannia160Programme,parseBritannia160,norwegianBritannia160Route,applyBritannia160Receipt} from "../scripts/norwegian-britannia160.mjs";
import {hoursFor} from "../src/availability.ts";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:50:00Z");
test("nonresident day spa programme uses stated weekdays and Sunday only",()=>{
 const r=britannia160,source={url:r.url,checkedAt:now.toISOString()},p=britannia160Programme(source),g=p.hours[0],s={...p,holidays:[]};
 const check=(date,a)=>assert.deepEqual(hoursFor(s,g,date,"no")?.map(x=>[x.start,x.end,x.restricted,x.publicBookable])??null,a,date);
 check("2027-01-02",null);check("2027-01-03",[[720,1080,true,true]]);check("2027-01-04",[[540,900,true,true]]);check("2027-01-09",null);check("2027-01-10",[[720,1080,true,true]]);
 assert.throws(()=>parseBritannia160("<title>Changed</title>",source,r.id,"<title>Changed</title>"));
});
test("exact public spa destination only, no mandatory booking or hotel-hours inference",()=>{
 const d=structuredClone(seed),r=britannia160;assert.equal(applyBritannia160Receipt(d,seed,now.toISOString()),true);
 const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];assert.ok(norwegianBritannia160Route(f,now).matches(f,s));assert.equal(s.sources.hours.url,r.url);assert.equal(s.sources.hoursSupplement.url,r.extraUrl);assert.equal(s.nonPublicAccess,undefined);
 assert.equal(applyBritannia160Receipt(d,seed,now.toISOString()),false);validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);wrong.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applyBritannia160Receipt(wrong,seed,now.toISOString()),false);
});
test("static health records exact offer without certifying walk-in or clearing current unanswered access",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 assert.equal(health.queue.some(x=>x.section===britannia160.id&&x.field==="hours"),true);assert.equal(health.registry.find(x=>x.section===britannia160.id).evidence.hours.known,true);
});
