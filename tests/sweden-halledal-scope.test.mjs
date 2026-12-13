import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="halledals-sport-och-simhall"),date="2027-07-14";
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table="<table><tr><th>Dag</th><th>Bad</th><th>Styrketräning</th><th>Kassa</th><th>Mer information</th></tr>"+
 days.map((d,i)=>"<tr><td>"+d+"</td><td>12:00–15:00</td><td>06:00–23:00</td><td>12:00–15:00</td><td>"+(i===5?"oktober - mars":i===2?"vuxensim, från 15 år":"")+"</td></tr>").join("")+"</table>";
const html="<main>"+table+"<p>Sommarstängt i bad- och sporthall under sommaren (juni - augusti).</p><p>Gymmet är öppet hela året.</p>"+
 "<p>På onsdagar efter klockan 17:00 har vi endast motionssim i simhallen. Åldersgräns 16 år (även i målsmans sällskap).</p></main>";
test("Hälledal closes only swimming and its entry while the gym stays on its own schedule",()=>{
 const section=parseRegistered(venue,html,html,date,date+"T10:00:00Z").sections[0];
 const [swim,gym,entry]=["swim","gym","entry"].map(k=>section.hours.find(h=>h.kind===k));
 for(const day of [date,"2027-09-25"]){
  assert.deepEqual(hoursFor(section,swim,day),[]);
  assert.deepEqual(hoursFor(section,entry,day),[]);
  assert.deepEqual(hoursFor(section,gym,day),[{start:360,end:1380}]);
 }
 assert.deepEqual(hoursFor(section,swim,"2027-10-02"),[{start:720,end:900}]);
 assert.match(swim.notes[0],/olika åldersgränser \(15 respektive 16 år\)/u);
 assert(section.notices.some(n=>n.text.includes("Gymmet")));
});
