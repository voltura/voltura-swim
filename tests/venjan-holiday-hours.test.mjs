import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="venjans-simhall"),today="2026-12-13";
const html="<p>Dambad: Torsdagar 17-20</p><p>Herrbad: Fredagar 17-20</p><p>Familjebad: Första Lördagen varje månad 11-14</p>" +
 "<p>(i regel är det ovanstående öppettider som gäller, men inte vid t.ex. röda dagar, se annonsering på Simhallen)</p>";
test("Venjan does not present ordinary family swim or closure as confirmed on an expressly excepted holiday",()=>{
 const s=parseRegistered(venue,html,html,today,today+"T10:00:00Z").sections[0],[swim]=s.hours;
 assert.deepEqual(hoursFor(s,swim,"2027-04-03"),[{start:660,end:840,note:"Familjebad"}]);
 assert.equal(hoursFor(s,swim,"2027-05-01"),null); // Saturday, May Day
 assert.equal(hoursFor(s,swim,"2026-12-25"),null);
 assert.deepEqual(hoursFor(s,swim,"2026-12-18"),[{start:1020,end:1200,note:"Herrbad"}]);
});

