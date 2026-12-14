import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.format==="horbyIndoor");
const names=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const tr=(a,b)=>"<tr><td>"+a+"</td><td>"+b+"</td></tr>";
const raw='<main><table>'+tr("Dag","Öppettider Allmänt Bad")+names.map(x=>tr(x,"09:00 – 20:00")).join("")+"</table></main>";
const day=(week, name)=>{
  const exceptions={ "52:Onsdag":[" 23/12 Lillejul","06:00 – 12:00"],"52:Torsdag":[" 24/12 Julafton","Stängt"],
    "52:Fredag":[" 25/12Juldagen","Stängt"],"53:Torsdag":[" 31/12 Nyårsafton","Stängt"],
    "53:Fredag":[" 1/1 Nyårsdagen","Stängt"],"1:Onsdag":[" 6/1 Trettondag Jul","11:00-16:45"] };
  const [label,clock]=exceptions[week+":"+name]??["","10:00 – 19:00"];
  return tr(name+label,clock);
};
const cal='<link rel="canonical" href="'+venue.exceptionsUrl+'"><meta name="moddate" content="2026-12-10"><main><h1>Jullov</h1>'+
  [52,53,1].map(n=>"<h2>Vecka "+n+"</h2><div><table>"+tr("Dag","Öppettider Allmänt bad")+
    names.map(name=>day(n,name)).join("")+"</table></div>").join("")+"</main>";
const run=(html,d)=>parseRegistered(venue,raw,raw,d,d+"T09:00:00Z",html).sections[0];
test("Hörby imports exact Christmas weeks and leaves lap sessions unknown on public-only dates",()=>{
  const section=run(cal,"2026-12-13");
  assert.equal(section.exceptions.length,38);
  assert.deepEqual(hoursFor(section,section.hours[0],"2027-01-06"),[{start:660,end:1005}]);
  assert.equal(hoursFor(section,section.hours[1],"2027-01-06"),null);
  assert.deepEqual(hoursFor(section,section.hours[1],"2027-01-01"),[]);
  assert.equal(run(cal,"2027-01-16").exceptions.length,0);
  assert.throws(()=>run(cal.replace("Onsdag 23/12","Onsdag 22/12"),"2026-12-13"),/Ambiguous Hörby/);
});

test("Hörby accepts a corroborated January holiday edition without requiring it year-round",()=>{
  const jan=cal.replace("2026-12-10","2027-01-04");
  const early=run(jan,"2027-01-04");
  assert.equal(early.statusRequired,true);
  assert.deepEqual(hoursFor(early,early.hours[0],"2027-01-06"),[{start:660,end:1005}]);
  const after=run(jan.replace("Jullov","Sportlov"),"2027-02-01");
  assert.equal(after.statusRequired,false);
  assert.equal(after.exceptions.length,0);
});
