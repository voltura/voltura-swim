import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
const v=venues.find(v=>v.id==="ekbacksbadet");
const holidays=[["Onsdag 23 dec","10.00–17.00"],["Torsdag 24 dec","Stängt"],["Fredag 25 dec","Stängt"],
 ["Lördag 26 dec","10.00–16.00"],["Torsdag 31 dec","Stängt"],["Fredag 1 januari","Stängt"],["Onsdag 6 januari","10.00–16.00"]];
const rest="<h3>Öppettider inomhusbadet</h3>"+["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"]
 .map(d=>"<p>"+d+": 10.00–20.00</p>").join("")+"<h3>Motionssim</h3><p>Måndag och onsdag: 10.00–12.00</p>"+
 "<p>Kassan stänger 30 min innan anläggningen</p><p>Senast uppdaterad: 22 september 2026</p>";
const make=(rows=holidays)=>"<h3>Öppettider i Jul/Nyår</h3>"+rows.map(([d,w])=>"<p>"+d+": "+w+"</p>").join("")+"<p>Övriga dagar ordinarie öppettider</p>"+rest;
const stamp="2026-12-13T22:32:00Z";
const get=(h,date="2026-12-13",prior)=>parseRegistered(v,h,undefined,date,stamp,undefined,prior).sections[0];
test("Ekbacksbadet uses calendar-checked holiday openings and separately closes entry 30 minutes early",()=>{
 const section=get(make()),[swim,lap,entry]=section.hours;
 assert.deepEqual(hoursFor(section,swim,"2026-12-23"),[{start:600,end:1020}]);
 assert.deepEqual(hoursFor(section,entry,"2026-12-23"),[{start:600,end:990}]);
 assert.equal(hoursFor(section,lap,"2026-12-23"),null);
 assert.deepEqual(publicHoursFor(section,swim,"2027-01-06"),[{start:600,end:930}]);
 assert.deepEqual(hoursFor(section,swim,"2026-12-24"),[]);
 assert.deepEqual(hoursFor(section,lap,"2027-01-01"),[]);
 assert.deepEqual(hoursFor(section,swim,"2026-12-27"),[{start:600,end:1200}]);
 assert.deepEqual(get(make(),"2027-01-07").exceptions,[]);
});
test("Ekbacksbadet rejects contradictory weekdays and retains verified previous holiday hours",()=>{
 const intact=get(make());
 const bad=make().replace("Onsdag 6 januari","Tisdag 6 januari");
 const uncertain=get(bad);
 assert.equal(uncertain.exceptions[0].unconfirmed,true);
 assert.equal(hoursFor(uncertain,uncertain.hours[0],"2027-01-06"),null);
 const retained=get(bad,"2026-12-13",intact);
 assert.deepEqual(retained.exceptions,intact.exceptions);
 assert.deepEqual(retained.sources.hours,intact.sources.hours);
 assert.equal(get(make(holidays.slice(1))).exceptions[0].unconfirmed,true);
});
