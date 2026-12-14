import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="hooks-herrgard-spa"), today="2026-12-13", oldUrl=venue.factsUrl;
const stamp=today+"T08:13:00Z";
const main="<main><h1>Dagspa</h1><p>Spaupplevelse över dagen</p></main>";
const reception="<main><p>Spa har öppet kl.</p><p>Spareceptionen är bemannad 09.00–20.00.</p></main>";
const old={...venue,format:"spaDayHours",hoursUrl:oldUrl,spaDayHours:{selector:"p",match:"har öppet kl.",
  week:[{from:0,to:6,pattern:"spareceptionen är bemannad\\s*(\\d{1,2}[.:]\\d{2}\\s*[–-]\\s*\\d{1,2}[.:]\\d{2})"}]}};
const known=parseRegistered(old,reception,main,today,stamp);
const available=new Map([[venue.url,main],[oldUrl,reception],[venue.visitPages[0].url,"<main><h2>Spaentré 9-12</h2></main>"]]);
const refresh=(pages,prior=known)=>importRegistered(async url=>{
  if(!pages.get(url)) throw new Error("Offline");
  return pages.get(url);
},async (label,run)=>{
  if(label!==venue.name&&!available.has(label)) return;
  try {return await run();} catch {return undefined;}
},{facilities:[prior]},stamp,today);
test("Hooks uses actual booked visits, not the reception timetable, and retires only that recognizable fallback",async()=>{
    assert.deepEqual(known.sections[0].hours[0].week[0],[{start:540,end:1200}]);
    const fresh=(await refresh(available)).find(x=>x.id===venue.id).sections[0];
    assert.deepEqual(fresh.hours,[]);
    assert(fresh.reservationOnly);
    assert(fresh.visit.notes.some(x=>x.includes("Välj datum för aktuella tider och priser.")));
    assert.equal(fresh.pools.length,5);
    const offline=(await refresh(new Map())).find(x=>x.id===venue.id).sections[0];
    assert.deepEqual(offline.hours,[]);
    assert.deepEqual(offline.booking,known.sections[0].booking);
    const alternative=structuredClone(known); alternative.sections[0].hours[0].label="Separat verifierad slot";
    assert.deepEqual((await refresh(new Map(),alternative)).find(x=>x.id===venue.id).sections[0].hours,alternative.sections[0].hours);
});
