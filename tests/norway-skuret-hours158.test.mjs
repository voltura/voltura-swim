import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {parseSkuretCards158,parseSkuretCapacity158,reviewedSkuretSlots158,applySkuretHours158Receipt,planSkuretHours158} from "../scripts/norwegian-skuret-hours158.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:15:00Z");
const get=d=>d.facilities.find(f=>f.id==="no-sandviken-sjobad");
const url="https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/";
function page(){return '<title>Skuret Sauna - felles booking | AdO arena</title><h1>Skuret Sauna - Felles booking</h1><p>Skuret Sauna på Sandviken Sjøbad, Elsesro. Antall personer i badstuen er maks 8. Oversikt over dag og tid finner du nedenfor.</p><div class="bg-white flex-row txt-medium radius-3"><div><h3>TIRSDAG 16.30-17.30</h3><p>05. jan.</p></div><div><a href="'+url+'2906/">Velg</a></div></div>';}
test("exact shared sauna date, weekday, product link and duration, never private seafront or ambiguous cards",()=>{
 const html=page();assert.deepEqual(parseSkuretCards158(html,now.toISOString()),[{date:"2027-01-05",start:990,end:1050,kind:"shared",event:"2906",link:url+"2906/"}]);
 for(const x of [html.replace("TIRSDAG","MANDAG"),html.replace("17.30","18.30"),html.replace(url+"2906/","https://example.test/"),html.replace("Sandviken Sjøbad","Other sauna")])assert.throws(()=>parseSkuretCards158(x,now.toISOString()));
 assert.equal(parseSkuretCapacity158("Bestill billetter Kun 8 plasser igjen. Felles sauna 149,- 0","shared"),true);
 assert.equal(parseSkuretCapacity158("Bestill billetter Kun 1 plass igjen. Felles sauna m/Aufguss 249,- 0","aufguss"),true);
 assert.equal(parseSkuretCapacity158("Bestill billetter Kun 0 plasser igjen. Felles sauna 149,- 0","shared"),false);
 assert.throws(()=>parseSkuretCapacity158("Bestill billetter Kun 8 plasser igjen. Felles sauna 149,- 0","aufguss"));
});
test("only Skuret shared sauna gains six date-specific public bookings, preserves distinct seafront and private offer",()=>{
 const d=structuredClone(seed),f=get(d),before=structuredClone(f);
 assert.equal(applySkuretHours158Receipt(d,seed,now.toISOString()),true);
 assert.deepEqual(f.sections[0],before.sections[0]);const s=f.sections[1];
 assert.deepEqual(s.hours,reviewedSkuretSlots158());assert.equal(s.hours.length,4);assert.equal(s.hours.flatMap(g=>g.week.flat()).filter(Boolean).length,6);
 assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"bookingRequired");
 for(const k of ["booking","admission","amenities","visit","pools"])assert.deepEqual(s[k],before.sections[1][k]);
 assert.equal(applySkuretHours158Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
});
test("full static health resolves upcoming public shared booking, plan separate exact route",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const health=await collectionHealth(actual,now),row=health.registry.find(x=>x.section==="no-skuret-sauna");
 assert.equal(row.status,"booking");assert.equal(health.queue.some(x=>x.section==="no-skuret-sauna"&&x.field==="hours"),false);
 assert.ok(row.sources.some(x=>x.field==="hours"&&x.url===url));
 const routes=[];planSkuretHours158(get(actual),now.toISOString(),(...r)=>routes.push(r));assert.equal(routes.length,1);assert.equal(routes[0][0],"no-skuret-sauna");
});
