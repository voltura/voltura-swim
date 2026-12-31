import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { bryggjusaunaUrl as url, bryggjusaunaForRefresh, parseBryggjusaunaHours } from "../scripts/bryggjusauna-hours.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-bryggjusauna", slug="bryggjusauna", adapter=bryggjusaunaForRefresh();
const fixture=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const now=new Date("2026-12-31T15:40:00Z");
const source={url,checkedAt:now.toISOString()};
const bookingUrl="https://bookings.brafasystems.com/t/bryggjusauna-isafirdi";
// Minimal authored markup reproducing only the operator's relevant text, no copied website data.
const html=`<html><head><title>Bryggjusauna - Ísafjörður</title><link rel="canonical" href="https://www.bryggjusauna.is"></head><body>
<main><h1>BRYGGJUSAUNA</h1><a href="${bookingUrl}">BÓKA</a><p>Við bókun færð þú aðgangskóða sem veitir aðgang að saununni á bókuðum tíma. Hægt að bóka stakt sæti í opnum tíma eða einkasaunu.</p></main>
<footer><div><p>Kristjánsgata 23<br>400 Ísafjörður</p></div>
<div><h4>Opnunartími</h4><p>Virkir dagar<br>10:00 – 22:00</p><p>Helgar<br>10:00 – 22:00</p></div>
<div><h4>Opening Hours</h4><p>Weekdays<br>10:00 – 22:00</p><p>Weekends<br>10:00 – 22:00</p></div></footer></body></html>`;
function verifyProgramme(parsed) {
  assert.deepEqual(parsed.hours[0].week,Array.from({length:7},()=>[{start:600,end:1320}]));
  assert.equal(parsed.hours[0].facilityOnly,true);
  assert.deepEqual(parsed.exceptions,[]);
  assert.equal(parsed.hours[0].validFrom,"2026-12-31");
  assert.equal(parsed.hours[0].validTo,"2027-01-31");
}
test("Bryggjusauna exact venue and booked-only daily 10–22, not walk-up availability",()=>{
  const parsed=parseBryggjusaunaHours(html,source,slug);
  verifyProgramme(parsed);
  const f=fixture(), s=f.sections[0];
  assert.ok(adapter.destination(f,s));
  assert.ok(adapter.owns(s,source));
  const fresh={...s,...parsed,sources:{...s.sources,hours:source}};
  assert.equal(fresh.reservationOnly,true);
  assert.deepEqual(plannedSwimWindows(fresh,parsed.hours[0],now,{date:"2026-12-31",minute:800,duration:20}),[]);
  assert.ok(adapter.owns(fresh,{url,checkedAt:"2027-01-01T10:00:00Z"}));
  assert.equal(parseBryggjusaunaHours(html,{url,checkedAt:"2027-01-01T10:00:00Z"},slug).hours[0].validTo,"2027-02-01");
  assert.equal(icelandPools.find(x=>x.id===id).url,url);
});
test("Bryggjusauna refuses changed public schedule, identity, access or independent exceptions",()=>{
  for(const changed of [
    html.replace("22:00","21:00"),html.replace("Opnunartími","Opening Hours"),
    html.replace("<h4>Opnunartími","<h4 hidden>Opnunartími"),
    html.replace("Virkir dagar<br>","Virkir dagar<br style='display:none'>"),
    html.replace("á bókuðum tíma","daglega"), html.replace("Kristjánsgata 23","Kristjánsgata 24"),
    html.replace(bookingUrl,"https://other.example/"),html.replace("</main>","<aside role='alert'>Pool closed</aside></main>"),
  ]) assert.throws(()=>parseBryggjusaunaHours(changed,source,slug));
  for(const change of [
    (f,s)=>{s.reservationOnly=false;},(f,s)=>{s.location=[64,-20];},(f)=>{f.name="Other";},
    (f,s)=>{s.nonPublicAccess=undefined;},(f,s)=>{s.booking[0].url="https://example.com";},
  ]) {const f=fixture();change(f,f.sections[0]);assert.equal(adapter.destination(f,f.sections[0]),false);}
  for(const change of [
    s=>{s.exceptions.push({from:"2027-01-01",to:"2027-01-01",intervals:[]});},
    s=>{s.sources.hours.url="https://independent.example/";},
    s=>{s.hours[0].week[0]=[];},s=>{s.sources.specialHours=source;},
  ]) {const s=fixture().sections[0];change(s);assert.equal(adapter.owns(s,source),false);}
});
test("Bryggjusauna live operator source and scheduled route",{
  skip:process.env.IS_BRYGGJU_LIVE!=="1",
},async()=>{
  const response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
  assert.equal(response.status,200);
  verifyProgramme(parseBryggjusaunaHours(await response.text(),source,slug));
  const snapshot={...catalogue,facilities:[fixture()]};
  const realNow=new Date();
  const result=await refreshNordicCatalogue(snapshot,{now:realNow,report:()=>{},canStartSource:()=>true});
  const section=result.facilities[0].sections[0];
  assert.equal(section.sources.hours.checkedAt,realNow.toISOString());
  assert.equal(section.reservationOnly,true);
  assert.equal(section.hours[0].facilityOnly,true);
  const health=await collectionHealth(result,realNow);
  assert.equal(health.registry[0].evidence.hours.mode,"scheduled");
  assert.equal(health.summary.hoursWithoutRoute.length,0);
  assert.ok(!health.queue.some(x=>x.field==="hours"&&x.action==="stale-evidence"));
});
