import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue = venues.find(v=>v.id==="osmo-simhall");
const content=(title,rows)=>'<div class="sv-collapsible-content"><h2>'+title+'</h2><div class="sv-vertical sv-layout env-collapse sv-clearfix"><div class="sv-text-portlet">'+
  rows.map(([heading,...lines])=>'<p><strong>'+heading+'</strong><br>'+lines.join("<br>")+'</p>').join("")+'</div></div></div>';
const ordinary=[
  ["Måndag","Klockan 14.30-20.00 Motionssim"],
  ["Tisdag","Klockan 06.00-08.00 Motionssim","Klockan 14.30-17.00 Allmänhetens bad (gratis för pensionärer 16.00-17.00)","Klockan 17.00-20.00 Motionssim"],
  ["Onsdag","Klockan 14.00-19.00 Allmänheten","Klockan 19.00-19.45 Vattengympa"],["Torsdag","Stängt"],
  ["Fredag","Klockan 06.00-08.00 Motionssim","Klockan 12.30-13.15 Vattengympa","Klockan 13.15-18.00 Allmänheten"],
  ["Lördag och söndag","Klockan 11.00-15.00 Allmänheten"],
];
const holiday=[
  ["Måndag 21 och 28 december","Klockan 11.00-18.00 Allmänheten","Klockan 18.00-20.00 Motionssim"],
  ["Tisdag 22 och 29 december","Klockan 06.00-08.00 Motionssim","Klockan 08.00-18.00 Allmänheten","Klockan 18.00-20.00 Motionssim"],
  ["Onsdag 23 och 30 december","Klockan 11.00-19.00 Allmänheten"],
  ["Julafton 24 december och Juldagen 25 december","Stängt"],["Nyårsafton 31 december och Nyårsdagen 1 januari","Stängt"],
  ["Måndag 4 januari","Klockan 11.00-18.00 Allmänheten","Klockan 18.00-20.00 Motionssim"],
  ["Tisdag 5 januari","Klockan 06.00-08.00 Motionssim","Klockan 08.00-18.00 Allmänheten","Klockan 18.00-20.00 Motionssim"],
  ["Onsdag 6 januari","Klockan 11.00-15.00 gratisbad för alla barn (endast lek, ingen motionsbana)"],
  ["Torsdag 7 januari","Klockan 11.00-15.00 Allmänheten"],
  ["Fredag 8 januari","Klockan 06.00-08.00 Motionssim","Klockan 12.30-13.15 Vattengympa","Klockan 13.00-18.00 Allmänheten"],
  ["Lördagar och söndagar","Klockan 11.00-15.00 Allmänheten"],
];
const use=(winter=holiday)=>'<link rel="canonical" href="/uppleva/se--gora/osmo-simhall"><main><h1>Ösmo simhall</h1>'+
  content("Ordinarie öppettider",ordinary)+content("Öppettider under jullovet 21 december - 8 januari",winter)+
  '<p>Sidan senast ändrad: <time datetime="2026-12-18T19:10:55+01:00">2026-12-18</time></p></main>';
const read=(html=use(),today="2026-12-20",prior)=>parseRegistered(venue,html,html,today,today+"T12:00:00Z",undefined,prior).sections[0];

test("Ösmo uses its new accordions without mixing public swimming, exercise and children’s play",()=>{
  const s=read(),[swim,lap]=s.hours;
  assert.equal(s.exceptions.length,38);
  assert.deepEqual(hoursFor(s,lap,"2026-12-23"),[{start:660,end:1140}]);
  assert.deepEqual(hoursFor(s,swim,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(s,lap,"2027-01-06"),[]);
  assert.equal(hoursFor(s,swim,"2027-01-06")[0].restricted,true);
  assert.deepEqual(hoursFor(s,lap,"2027-01-08"),[{start:360,end:480},{start:780,end:1080}]);
  assert.deepEqual(hoursFor(s,lap,"2027-01-12"),[{start:360,end:480},{start:870,end:1020},{start:1020,end:1200}]);
});
test("A partial, mismatched or undated Ösmo page cannot overwrite its last verified holiday schedule",()=>{
  const prior=read();
  assert.throws(()=>read(use(holiday.filter(([title])=>title!=="Onsdag 6 januari")),"2026-12-20",prior),/Missing Ösmo Christmas date/u);
  assert.throws(()=>read(use().replace("Klockan 11.00-15.00 gratisbad för alla barn (endast lek, ingen motionsbana)","Tillfälligt fel"),"2026-12-20",prior),/Incomplete Ösmo Christmas timetable/u);
  assert.throws(()=>read(use().replace("/uppleva/se--gora/osmo-simhall","/uppleva/annat"),"2026-12-20",prior),/Unverified/u);
  assert.throws(()=>read(use().replace("2026-12-18T","2027-12-18T"),"2026-12-20",prior),/changed/u);
});
