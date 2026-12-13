import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor, plannedSwimWindows, publicHoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="storumans-simhall"),today="2026-12-14";
const table=(head,monday)=>"<table><tr><th>Dag</th>"+head.map(s=>"<th>"+s+"</th>").join("")+"</tr>"+
 ["Måndag","Tisdag","Onsdag","Torsdag","Fredag"].map((day,i)=>"<tr><td>"+day+"</td>"+(i?monday.map(()=>"Stängt"):monday).map(s=>"<td>"+s+"</td>").join("")+"</tr>").join("")+"</table>";
test("Storuman’s ages 0–5 pool session remains listed but never counts as general public swimming",()=>{
 const html=table(["Kassan öppen","Bassäng öppen","Morgon-sim"],["16:00–19:00","16:00–19:00","Stängt"])+
 table(["Bassäng öppen","Morgon-sim","Småbarns-sim"],["18:00–19:00","Stängt","16:00–18:00"]);
 const s=parseRegistered(venue,html,html,today,today+"T10:00:00Z").sections[0];
 const [,lap,therapy,children]=s.hours;
 assert.deepEqual(hoursFor(s,children,today),[{start:960,end:1080,note:"För barn 0–5 år",restricted:true}]);
 assert.deepEqual(plannedSwimWindows(s,children,new Date(today+"T10:00:00Z"),{date:today,minute:1000}),[]);
 assert.deepEqual(publicHoursFor(s,therapy,today),[{start:1080,end:1140}]);
 assert.deepEqual(publicHoursFor(s,lap,today),[{start:960,end:1140}]);
});

