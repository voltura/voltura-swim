import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor, publicHoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="sorredsbadet"),today="2026-12-13";
const html="<main><h1>Sörredsbadet</h1><h2>Motionssim</h2><p>v.52<br>Måndag 10:00-13:00 (13-16*)<br>Tisdag 08:00-13:00 (13-14:30*)<br>Onsdag Stängt<br>* 2 mittbanor<br>v.53<br>Måndag 12:10-18:00</p></main>";
const read=doc=>parseRegistered(venue,doc,doc,today,today+"T10:00:00Z").sections[0];
test("Sörredsbadet includes public two-lane hours only when the exact week explains the footnote",()=>{
 const section=read(html),[swim]=section.hours;
 assert.deepEqual(publicHoursFor(section,swim,"2026-12-21"),[{start:600,end:780},{start:780,end:960,note:"Två mittbanor"}]);
 assert.deepEqual(hoursFor(section,swim,"2026-12-22"),[{start:480,end:780},{start:780,end:870,note:"Två mittbanor"}]);
 assert.deepEqual(hoursFor(section,swim,"2026-12-23"),[]);
 assert.equal(hoursFor(section,swim,"2027-01-04"),null);
 const elsewhere=read(html.replace("* 2 mittbanor<br>v.53","v.53<br>* 2 mittbanor"));
 assert.equal(hoursFor(elsewhere,elsewhere.hours[0],"2026-12-21").length,1);
 assert.throws(()=>read(html.replace("(13-16*)","(12-16*)")),/Conflicting/);
});

