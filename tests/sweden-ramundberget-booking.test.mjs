import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor, generallyBookable, plannedSwimWindows} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="ramundbergets-fjallgard-pool"),date="2026-12-20",stamp=date+"T10:00:00Z";
const html="<main><p>Tidsbokning gäller för både hotellgäster och övriga besökare och görs i receptionen på Hotell Fjällgården.</p><h2>Pool, gym &amp; bastu</h2><div>"+
"<p>Gäller 19 dec 2026 – 11 apr 2027</p><ul>"+["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>"<li><p>"+d+" 11:00–20:00</p></li>").join("")+"<li><p>18 mars Stängt</p></li></ul></div></main>";
const read=text=>parseRegistered(venue,text,text,date,stamp).sections[0];
test("Ramundberget is open to public only through required advance booking, without assumed availability",()=>{
 const section=read(html),[swim]=section.hours;
 assert(section.reservationOnly);
 assert(section.booking.length);
 assert(hoursFor(section,swim,date).every(generallyBookable));
 assert.deepEqual(plannedSwimWindows(section,swim,new Date(stamp),{date,minute:730}),[]);
 assert.deepEqual(hoursFor(section,swim,"2027-03-18"),[]);
 assert.throws(()=>read(html.replace("Tidsbokning gäller för både","Bokning endast för")),/Missing verified Ramundberget/);
});
