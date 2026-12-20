import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="tollstorpshallen");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const week52=["Stängt","13.30 - 20.00","06.00 - 17.00","Stängt","Stängt","Stängt","13.00 - 17.00"];
const week53=["10.00 - 14.00","10.00 - 20.00","06.00 - 17.00","Stängt","Stängt","09.00 - 14.00","13.00 - 17.00"];
const week1=["10.00 - 14.00","10.00 - 17.00","Stängt","13.30 - 19.00","10.00 - 19.00","09.00 - 14.00","13.00 - 17.00"];
const normal=["Stängt","13.30-20.00","06.00 - 10.00, 13.30 - 20.00","13.30-19.00","10.00-19.00","9.00-14.00","13.00-17.00"];
const table=(title,week)=>'<div class="sv-collapsible-content"><p>'+title+'</p><div><table>'+
  week.map((clock,i)=>"<tr><td>"+days[i]+"</td><td>"+clock+"</td></tr>").join("")+"</table></div></div>";
const page='<link rel="canonical" href="'+new URL(venue.url).pathname+'"><meta name="rek:moddate" content="2026-12-10T09:20:32.000Z">'+
  '<main><div class="pagecontent">'+table("Öppettider v. 52",week52)+table("Öppettider v. 53",week53)+
  table("Öppettider v. 1",week1)+table("Ordinarie öppettider",normal)+
  '<ul><li>Kassan stänger 45 minuter före badtidens slut.</li><li>Alla måste stiga upp ur bassängen 20 minuter innan stängning.</li>'+
  '<li>Familjebad: Fredagar efter 17.00 är det endast öppet för barn under 16 år i målsmans sällskap.</li></ul></div></main>';
const read=(html=page,today="2026-12-20")=>parseRegistered(venue,html,html,today,today+"T12:00:00Z").sections[0];
test("Töllstorp separates three dated holiday weeks, comparable water and last-entry cutoffs, and ordinary hours",()=>{
  const s=read(),[swim,entry]=s.hours;
  assert.equal(s.exceptions.length,42);
  assert.deepEqual(hoursFor(s,swim,"2026-12-23"),[{start:360,end:1000}]);
  assert.deepEqual(hoursFor(s,entry,"2026-12-23"),[{start:360,end:975}]);
  assert.deepEqual(hoursFor(s,swim,"2026-12-25"),[]);
  assert.deepEqual(hoursFor(s,swim,"2026-12-28"),[{start:600,end:820}]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-06"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-08"),[{start:600,end:1020},
    {start:1020,end:1120,restricted:true,note:"Familjebad för barn under 16 år med målsman"}]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-13"),[{start:360,end:580},{start:810,end:1180}]);
  assert.equal(read(page,"2027-01-11").exceptions.length,0);
});
test("Töllstorp never promotes a holiday week to ordinary or accepts partial/future holiday proof",()=>{
  assert.throws(()=>read(page.replace(table("Ordinarie öppettider",normal),"")),/regular table/u);
  assert.throws(()=>read(page.replace(table("Öppettider v. 53",week53),table("Öppettider v. 53",week53.slice(0,-1)))),/Incomplete/u);
  assert.throws(()=>read(page.replace("2026-12-10T","2027-01-10T")),/Unverified/u);
});
