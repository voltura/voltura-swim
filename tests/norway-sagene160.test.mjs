import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {sagene160,parseSagene160Cards,sagene160Programme,verifySagene160Owner,norwegianSagene160Route,applySagene160Receipt} from "../scripts/norwegian-sagene160.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:55:00Z");
const card=(date,name,mark,time,cap="(12)")=>({header:name+"\n"+date,text:[name,date,mark,time,cap].join("\n")});
const publicName="Sagene Folkebad - fellesbadstue",nakedName=publicName+" - NAKEN";
test("pool-labeled cards only: partial water times, family and women restrictions, and sold-out handling",()=>{
 const date="2027-01-05",rows=[card(date,publicName,"Bassengtid 6.30-8.30","06:30 - 09:30"),card(date,publicName,"Bassengtid kl. 16-17","16:00 - 17:30"),card(date,publicName,"KUN BADSTUE","16:30 - 18:00"),card(date,publicName,"BASSENG","19:00 - 20:30","(0)")];
 assert.deepEqual(parseSagene160Cards(date,rows),[[390,570,390,510,"all"],[960,1050,960,1020,"all"]]);
 assert.throws(()=>parseSagene160Cards(date,[{...rows[0],header:"Wrong venue"}]));assert.throws(()=>parseSagene160Cards(date,[rows[0],rows[0]]));assert.throws(()=>parseSagene160Cards(date,[card(date,publicName,"Unknown","16:00 - 17:30")]));
 const th="2027-01-07";assert.deepEqual(parseSagene160Cards(th,[card(th,nakedName,"Basseng fra 21.15","20:30 - 22:00","18 ledige plasser"),card(th,nakedName,"Bassengtid 21.15-22.15","21:00 - 22:30","16 ledige plasser")]),[[1260,1350,1275,1335,"naked"]]);
 const sun="2027-01-03";assert.deepEqual(parseSagene160Cards(sun,[card(sun,publicName,"KVINNER/HEN - BASSENG","09:00 - 10:30"),card(sun,"Sagene Folkebad - FAMILIEBADING","BASSENG","11:00 - 13:00")]),[[540,630,540,630,"women"],[660,780,660,780,"family"]]);
 assert.throws(()=>verifySagene160Owner("<title>Wrong venue</title>"));
});
test("dated public pool portions never merge overlapping bookings or label all saunas as swimmer access",()=>{
 const r=sagene160,source={url:r.owner,checkedAt:now.toISOString()},p=sagene160Programme(r.receipt.map(([date,slots])=>({date,slots})),source);
 assert.equal(p.hours.length,59);assert.ok(p.hours.every(g=>g.validFrom===g.validTo&&g.bookingSlots===undefined&&g.facilityOnly&&g.source.url.endsWith(g.validFrom)&&g.week.flat().filter(Boolean).length===1));
 const woman=p.hours.find(g=>g.label.includes("kvinner"));assert.equal(woman.week.flat().filter(Boolean)[0].publicBookable,undefined);
 const th=p.hours.filter(g=>g.validFrom==="2027-01-07");assert.equal(th.length,2);assert.ok(th.every(g=>g.notes[0].includes("Nakendag")));
});
test("exact venue receipt preserves existing public access and booking evidence",()=>{
 const d=structuredClone(seed),r=sagene160;assert.equal(applySagene160Receipt(d,seed,now.toISOString()),true);
 const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];assert.ok(norwegianSagene160Route(f,now).matches(f,s));assert.equal(s.sources.hoursSupplement.url,r.product);assert.equal(s.nonPublicAccess,undefined);
 assert.equal(applySagene160Receipt(d,seed,now.toISOString()),false);validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);wrong.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applySagene160Receipt(wrong,seed,now.toISOString()),false);
});
test("static health knows pool slots without falsely claiming venue closure/open walk-up",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now),row=health.registry.find(x=>x.section===sagene160.id);
 assert.equal(row.evidence.hours.known,true);assert.equal(row.status,"unconfirmed");assert.equal(health.queue.some(x=>x.section===sagene160.id&&x.field==="hours"),true);
});
