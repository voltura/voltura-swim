import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {municipal159,municipal159Programme,parseMunicipal159,municipal159Fingerprint,norwegianMunicipal159Route,applyMunicipal159Receipt} from "../scripts/norwegian-municipal159.mjs";
import {hoursFor} from "../src/availability.ts";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:40:00Z");
test("Valle's Tuesday audience programme distinguishes separate sauna times",()=>{
 const r=municipal159[0],source={url:r.url,checkedAt:now.toISOString()},p=municipal159Programme(r,source);
 const g=p.hours[0];assert.equal(g.kind,"swim");assert.equal(g.validFrom,"2027-01-04");
 assert.deepEqual(g.week[1].map(x=>[x.start,x.end,x.restricted]),[[960,1080,true],[1080,1140,true],[1140,1260,true]]);
 assert.deepEqual(g.week[2],[]);assert.ok(g.notes[1].includes("Badstova"));assert.equal(p.hoursSupplement.url,r.extraUrl);
 assert.throws(()=>parseMunicipal159(r,"<title>Different</title>",source,r.id,"<title>Different</title>"));
});
test("Frøya exact parity and opening season do not imply therapy pool operation",()=>{
 const r=municipal159[1],source={url:r.url,checkedAt:now.toISOString()},p=municipal159Programme(r,source),g=p.hours[0],s={...p,holidays:[]};
 const check=(date,a)=>assert.deepEqual(hoursFor(s,g,date,"no")?.map(x=>[x.start,x.end])??null,a,date);
 check("2027-01-03",null);check("2027-01-05",[[1020,1140]]);check("2027-01-07",[[1020,1200]]);check("2027-01-08",[[1020,1140]]);check("2027-01-10",[[900,1020]]);
 check("2027-01-14",[[1020,1140]]);check("2027-01-15",[]);check("2027-01-17",[]);check("2027-01-24",[[900,1020]]);check("2027-02-02",null);
 assert.ok(g.notes[0].includes("Terapibassenget er stengt"));assert.throws(()=>municipal159Fingerprint("<title>Changed</title>",r.url),/accordion changed/);
});
test("exact destinations only; existing checked hours and unrelated fields remain intact",()=>{
 const d=structuredClone(seed);assert.equal(applyMunicipal159Receipt(d,seed,now.toISOString()),true);
 for(const r of municipal159){const f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];assert.ok(norwegianMunicipal159Route(f,now).matches(f,s));assert.equal(s.sources.hours.url,r.url);assert.ok(s.hours.length===1);}
 assert.equal(applyMunicipal159Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);for(const r of municipal159)wrong.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applyMunicipal159Receipt(wrong,seed,now.toISOString()),false);
});
test("full static health resolves exactly Valle and Frøya hour routes",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 for(const r of municipal159)assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false,r.id);
});
