import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="borgholms-badhus");
const tables=(title,ordinary,special)=>"<section><h3>"+title+"</h3><table class='mabel-bhi-businesshours'>"+["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(day=>"<tr><td>"+day+"</td><td>"+ordinary+"</td></tr>").join("")+"</table>"+
  "<table class='mabel-bhi-businesshours'><tr><td>23/12</td><td>"+special+"</td></tr></table></section>";
const page="<main><p>När det är bad & lek är det enbart två banor öppen för motionssim.</p>"+
  "<p>Motionssimmet är öppet enligt informationen nedan. Övrig tid är det stängt alternativt simskola eller simkurser. Endast för dig över 16 år!</p>"+
  tables("Öppettider Bad & lek","11:00–18:00","11:00–16:00")+
  tables("Öppettider Motionssim","11:00–20:30","11:00–17:00")+
  tables("Öppettider Gym","06:00–21:00","10:00–19:00")+"</main>";
const read=(html,prior)=>parseRegistered(venue,html,undefined,"2026-12-13","2026-12-13T10:11:00Z",undefined,prior).sections[0];
test("Borgholm restricts dedicated lap swim without restricting the two public lanes",()=>{
  const section=read(page);
  const x=d=>hoursFor(section,section.hours[1],d).map(w=>[w.start,w.end,!!w.restricted]);
  assert.deepEqual(x("2026-12-16"),[[660,1080,false],[1080,1230,true]]);
  assert.deepEqual(x("2026-12-23"),[[660,960,false],[960,1020,true]]);
  assert.deepEqual(hoursFor(section,section.hours[0],"2026-12-23"),[{start:660,end:960}]);
  assert.throws(()=>read(page.replace("Endast för dig över 16 år!",""),section),/Ambiguous Borgholm/);
});

test("Borgholm named New Year's Day closure stays in the January following its December edition",()=>{
  const jan=page.replaceAll("<td>23/12</td>","<td>Nyårsdagen</td>").replace("11:00–16:00</td>","Stängt</td>");
  const section=read(jan);
  assert(section.exceptions.some(x=>x.from==="2027-01-01" && x.label==="Bad och lek" && x.intervals.length===0));
  assert(!section.exceptions.some(x=>x.from==="2026-01-01"));
});

test("Borgholm rejects contradictory duplicate holiday rows before classifying age access",()=>{
  const conflict=page.replace("<td>11:00–16:00</td></tr></table>","<td>11:00–16:00</td></tr><tr><td>23/12</td><td>Stängt</td></tr></table>");
  assert.throws(()=>read(conflict),/Conflicting Borgholm/);
});
