import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {vestkant160,verifyVestkant160Calendar,verifyVestkant160Owner,vestkant160Programme,norwegianVestkant160Route,applyVestkant160Receipt} from "../scripts/norwegian-vestkant160.mjs";
import {hoursFor,weekday} from "../src/availability.ts";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T14:05:00Z");
const r=vestkant160,dayNames=["mandag","tirsdag","onsdag","torsdag","fredag","lørdag","søndag"];
const rows=Array.from({length:31},(_,i)=>{const date="2027-01-"+String(i+1).padStart(2,"0"),d=weekday(date),disabled=i===0||d===5;return [(disabled?"Not available ":"Choose ")+dayNames[d]+" "+(i+1)+". januar 2027",String(disabled)]});
test("calendar dates independently corroborate complete external guest Saturday exclusion",()=>{
 assert.ok(verifyVestkant160Calendar(rows,"2027-01-02"));
 const bad=structuredClone(rows);bad[8]=["Choose lørdag 9. januar 2027","false"];assert.throws(()=>verifyVestkant160Calendar(bad,"2027-01-02"),/Saturday currently bookable/);
 const missing=structuredClone(rows);missing.splice(9,1);assert.throws(()=>verifyVestkant160Calendar(missing,"2027-01-02"));
 assert.throws(()=>verifyVestkant160Owner("<title>Wrong venue</title>","<title>Wrong venue</title>"));
});
test("Saturday is no external regular session only; Sunday and historical holiday uncertainty retained",()=>{
 const source={url:r.url,checkedAt:now.toISOString()},p=vestkant160Programme(source,{hours:[]}),g=p.hours[0],s={...p,holidays:[]};
 assert.deepEqual(hoursFor(s,g,"2027-01-02","no"),[]);assert.equal(hoursFor(s,g,"2027-01-03","no"),null);
 assert.deepEqual(hoursFor(s,g,"2027-01-04","no").map(x=>[x.start,x.end]),[[420,1260]]);
 assert.deepEqual(hoursFor(s,g,"2027-01-10","no").map(x=>[x.start,x.end]),[[840,1200]]);
 assert.ok(g.notes[0].includes("Hotellgjester og medlemmer har egne tider"));
});
test("exact public destination receipt retains checked prior source and does not change public access classification",()=>{
 const d=structuredClone(seed),f=d.facilities.find(f=>f.id===r.id),s=f.sections[0];
 const prior={url:r.url,checkedAt:"2026-12-30T12:00:00Z"};
 s.hours=[{kind:"swim",label:"Vestkantbadet",facilityOnly:true,week:[[{start:420,end:1260}],[{start:420,end:1260}],[{start:420,end:1260}],[{start:420,end:1260}],[{start:420,end:1200}],null,[{start:840,end:1200}]],validFrom:"2026-12-12",validTo:"2027-01-31",notes:["Fra 16 år. Eksterne gjester i Vestkantbadet, ikke takbassenget."],source:prior}];
 s.sources.hours=prior;s.exceptions=[{from:"2026-12-21",to:"2027-01-03",unconfirmed:true}];
 assert.equal(applyVestkant160Receipt(d,seed,now.toISOString()),true);assert.equal(s.hours.length,2);assert.equal(s.hours[0].validTo,"2027-01-01");assert.deepEqual(s.hours[0].source,prior);assert.equal(s.nonPublicAccess,undefined);
 assert.ok(norwegianVestkant160Route(f,now).matches(f,s));assert.equal(applyVestkant160Receipt(d,seed,now.toISOString()),false);validateMarketCatalogue("no",d);
});
test("static health resolves current external public Saturday programme",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const health=await collectionHealth(actual,now);
 assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false);
});
