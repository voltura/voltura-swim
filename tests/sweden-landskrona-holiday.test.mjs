import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="landskrona-tillfalliga-simhall");
const base="<table><caption>Öppettider – motionssim</caption><tr><th>Dag</th><th>Tid</th></tr><tr><td>Måndag-fredag</td><td>06.00–07.30</td></tr></table><table><caption>Öppettider – allmänhetens bad</caption><tr><th>Dag</th><th>Tid</th></tr><tr><td>Lördag</td><td>13.00–16.00</td></tr><tr><td>19 december</td><td>Stängt på grund av simtävling</td></tr></table><p>Bassängen stänger 30 minuter innan stängning.</p>";
const fixture=[
 ["23-27/12","Stängt","Stängt"],["28-29/12","06.00-08.00","11.00-15.00"],
 ["30/12","06.00-08.00 & 19.00-20.30","11.00-15.00"],["31/12-1/1","Stängt","Stängt"],["2/1","-","13.00-15.30"],["3/1","Stängt","Stängt"],
 ["4-5/1","06.00-08.00","11.00-15.00"],["6/1","06.00-08.00 & 19.00-20.30","11.00-15.00"],
 ["7-8/1","06.00-08.00","11.00-15.00"],["9/1","-","13.00-15.30"],["10/1","Stängt","Stängt"]
];
const make=(rows=fixture,year=2026)=>"<main>"+base+"<table><caption>Öppettider jul och nyår</caption>"+
  "<tr><th>Dag</th><th>Motionssimning</th><th>Allmänhetens bad</th></tr>"+rows.map(row=>"<tr>"+row.map(s=>"<td>"+s+"</td>").join("")+"</tr>").join("")+
  "</table><footer><div><span>Uppdaterad: </span><time datetime='"+year+"-12-09'>9 december "+year+"</time></div></footer></main>";
const read=(html=make(),day="2026-12-13",prior)=>parseRegistered(venue,html,html,day,day+"T09:00:00Z",undefined,prior).sections[0];
test("Landskrona maps all 19 Christmas and New Year dates to separate lap and public swim schedules",()=>{
  const section=read(),[lap,swim]=section.hours;
  assert.equal(section.exceptions.filter(x=>x.from>="2026-12-23"&&x.to<="2027-01-10").length,38);
  assert.deepEqual(hoursFor(section,lap,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-01"),[]);
  assert.deepEqual(hoursFor(section,lap,"2026-12-30"),[{start:360,end:480},{start:1140,end:1230}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-02"),[{start:780,end:930}]);
  assert.deepEqual(hoursFor(section,lap,"2027-01-02"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-16"),[{start:780,end:930}]); // ordinary Saturday water cutoff
  assert(!section.hours.some(g=>g.kind==="entry"));
  assert.throws(()=>read(make(fixture.slice(0,-1))),/Missing date/);
  assert.throws(()=>read(make([...fixture,fixture[0]])),/Overlapping/);
  assert.throws(()=>read("<main>"+base+"</main>","2026-12-14",section),/previously verified/);
  assert.equal(read(make(fixture,2025)).exceptions.filter(x=>x.from>="2026-12-23").length,0);
});
