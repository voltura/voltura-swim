import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {hirtshalsPool as route,hirtshalsHolidayRows} from "../scripts/hirtshals-pool-hours.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const base=data.facilities.find(f=>f.id===route.id),source={url:route.url,checkedAt:"2026-12-31T17:40:00Z"};
// Minimal synthetic public and private event sections, not a downloaded page.
const html=`<link rel="canonical" href="${route.url}"><title>Public pool</title>
<div><h1>Saunagus</h1><h3>Fredag 17:00 - 19:00</h3></div>
<div><h1>Svømmehal og lille saunaer</h1><h4>Åbningstider<br>Onsdag 18:30 - 20:15<br>Torsdag 19:30 - 21:15<br>Søndag 10:30 - 13:00<br>Vi kalder "op af vandet" 10-15 før lukketid.</h4>
<a href="${route.url}">SKAL DU I SVØMMEHALLEN <br>BETALER DU I DØREN VED LIVREDDEN</a></div>`;
test("Hirtshals dated public swim is separate from special paid sauna-only events",()=>{
 const f=structuredClone(base),s=f.sections[0];
 assert.throws(()=>route.parse(html,source,f.id),/poster not revalidated/u);
 const p=route.parse(html,source,f.id,{verified:true});
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-24","dk"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","dk"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01","dk"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03","dk"),[{start:630,end:765}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-29","dk"),[{start:600,end:705}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-08","dk"),[]);
 assert.ok(isCatalogue({...data,facilities:[f]}));
 assert.deepEqual(route.parse(html,{...source,checkedAt:"2027-01-04T10:00:00Z"},f.id,{historical:true}).exceptions,hirtshalsHolidayRows());
});
test("unowned venue and closure reject before network",async()=>{
 for(const change of [s=>s.address="Other hall",s=>s.exceptions.push({from:"2027-01-04",to:"2027-01-04",intervals:[]})]){
  const f=structuredClone(base),s=f.sections[0];change(s);
  await assert.rejects(route.extra({facility:f,section:s,source,html,fetchImpl:async()=>assert.fail("Unexpected network")}),/unowned holiday/u);
 }
});
