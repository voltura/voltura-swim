import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { malaWinterUrl } from "../scripts/mala-winter-edition.mjs";

const venue=registry.find(v=>v.id==="mala-simhall");
const date="2026-12-22", stamp=date+"T13:03:00Z";
const weekly="<main><div><p>Ordinarie öppettider</p><p>Måndag kl. 12:00–20:00</p><p>Öppettider för motionssim<br>Tisdag kl. 06:30–08:00</p><p>För motionssim krävs bokning, åldersgräns 13 år</p></div></main>";
const publicDates = ["Måndag 21/12","Tisdag 22/12","Onsdag 23/12","Måndag 28/12","Tisdag 29/12","Onsdag 30/12","Måndag 4/1","Tisdag 5/1","Onsdag 6/1","Torsdag 7/1","Fredag 8/1"];
const privateDates = ["Torsdag 24/12","Fredag 25/12","Lördag 26/12","Torsdag 31/12","Fredag 1/1","Lördag 2/1"];
const laps=["Tisdag 22/12","Tisdag 29/12","Tisdag 5/1","Torsdag 7/1"];
const holiday='<head><link rel="canonical" href="'+malaWinterUrl+'"></head><main><article class="article"><h1>ÖPPETTIDER MALÅ SIMHALL JULLOV</h1>'+
  '<p><strong>Öppettider för allmänheten enligt nedan,</strong></p><p>'+
  publicDates.map(d=>d+" kl. 10:00-"+(d==="Onsdag 6/1"?"20:00":"16:00")).join("<br>")+"</p>"+
  '<p><strong>Bokningsbara tider enligt nedan,</strong><br>'+privateDates.map(d=>d+" kl. 09:00-20:00").join("<br>")+"</p>"+
  '<p><strong>Motionssim</strong><br>'+laps.map(d=>d+" kl. 06:30-08:00<br>kl. 16:00-22:00").join("<br>")+
  '<br><strong>Övriga dagar/tider som ej nämnts ovan är simhallen stängd.</strong></p></article><footer>Senast uppdaterad den 15 december 2026</footer></main>';
const unpack=(html,today=date,previous,at=stamp)=>parseRegistered(venue,weekly,weekly,today,at,html,previous).sections[0];
const on=(section,day,label)=>section.exceptions.find(row=>row.from===day&&row.label===label);

test("Malå binds public, private-booking and lap hours to the exact Christmas edition",()=>{
  const section=unpack(holiday);
  assert.deepEqual(on(section,"2026-12-22","Allmänt bad").intervals,[{start:600,end:960}]);
  assert.deepEqual(on(section,"2026-12-22","Motionssim").intervals.map(t=>[t.start,t.end,t.restricted]),[[390,480,true],[960,1320,true]]);
  for(const d of ["2026-12-24","2027-01-02","2026-12-27"]) {
    assert.deepEqual(on(section,d,"Allmänt bad").intervals,[]);
    assert.deepEqual(on(section,d,"Motionssim").intervals,[]);
  }
  assert.ok(section.notices.some(n=>n.from==="2026-12-24"&&n.text.includes("Endast bokningsbart bad")));
  assert.deepEqual(on(section,"2027-01-06","Allmänt bad").intervals,[{start:600,end:1200}]);
  assert.equal(on(section,"2027-01-09","Allmänt bad"),undefined);
  assert.equal(unpack(undefined,"2027-01-09").statusRequired,false);
});
test("Malå rejects an unproven edition, retains the last-good status timestamp on fetch failure",()=>{
  assert.throws(()=>unpack(holiday.replace(malaWinterUrl,"https://www.mala.se/annan-simhall/")),/Unrecognized Malå Christmas/u);
  assert.throws(()=>unpack(holiday.replace("15 december 2026","15 december 2025")),/Unrecognized Malå Christmas/u);
  assert.throws(()=>unpack(holiday.replace("Övriga dagar/tider som ej nämnts ovan är simhallen stängd.","")),/Incomplete/u);
  const old=unpack(holiday);
  const outage=unpack(undefined,date,old,date+"T14:03:00Z");
  assert.deepEqual(outage.sources.status,old.sources.status);
  assert.deepEqual(outage.exceptions,old.exceptions);
  assert.deepEqual(outage.notices,old.notices);
});

test("Malå accepts the revised December 16 edition without treating Christmas Eve as walk-in",()=>{
  const revised=holiday.replace("15 december 2026","16 december 2026")
    .replaceAll("kl. 10:00-16:00","kl. 12:00-16:00")
    .replace("Torsdag 24/12 kl. 09:00-20:00","Torsdag 24/12 kl. 09:00-16:00");
  const section=unpack(revised,"2026-12-20");
  assert.deepEqual(on(section,"2026-12-21","Allmänt bad").intervals,[{start:720,end:960}]);
  assert.deepEqual(on(section,"2026-12-24","Allmänt bad").intervals,[]);
  assert.ok(section.notices.some(n=>n.from==="2026-12-24"&&n.text.includes("09:00–16:00")));
  assert.throws(()=>unpack(revised.replace("16 december 2026","17 december 2026")),/Unrecognized Malå Christmas/u);
});
