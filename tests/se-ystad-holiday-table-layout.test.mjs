import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { addDays, weekday, hoursFor } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };

const venue = registry.find(v => v.id === "ystad-arena-bad");
const start = "2026-12-21", today = "2026-12-16", stamp = today + "T12:09:00Z";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const table = (heading, cells, caption = "") => "<table>" + (caption ? "<caption>"+caption+"</caption>" : "")
  + "<tr>" + heading.map(x => "<th>"+x+"</th>").join("") + "</tr>"
  + cells.map(row => "<tr>" + row.map(x => "<td>"+x+"</td>").join("") + "</tr>").join("") + "</table>";
const cols = ["", "Reception och café", "Motionsbassäng", "Familjebad"];
const range = Array.from({length:21},(_,i)=>addDays(start,i));
const labels = range.map(date => days[weekday(date)]+" "+Number(date.slice(8))+"/"+Number(date.slice(5,7)));
labels[3] = "Julafton 24/12";
const general = table(cols,days.map(day=>[day,"08.00–19.00","08.00–19.30","12.00–19.30"]),"Ordinarie öppettider");
const winter = "<div class='sv-text-portlet-content'><p>Jullov 21 december 2026 - 10 januari 2027</p>"
  + table(cols,labels.map(l=>[l,"08.00–17.00","08.00–17.30","09.00–17.30"]))+"</div>";
const extra = "<div data-ystad-holiday>"+table(["Datum","Wibit","Hopptornet","Multibassängen"],labels.map(l=>[l,"Stängt","Stängt","09.00–16.15"]))+"</div>";
const page = '<link rel="canonical" href="'+venue.hoursUrl+'"><main><h1>Öppettider Ystad Arena Bad</h1>'+general+winter+extra+'</main>';
const read = (html,previous) => parseRegistered(venue,html,undefined,today,stamp,undefined,previous).sections[0];

test("Ystad reads the exact heading-based holiday board and never invents an ordinary fourth column",()=>{
  const s=read(page);
  assert.equal(s.exceptions.length,84);
  assert.deepEqual(hoursFor(s,s.hours[3],"2026-12-21"),[{start:540,end:975}]);
  assert.equal(hoursFor(s,s.hours[3],"2027-01-11"),null);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-11"),[{start:480,end:1170}]);
  assert.throws(()=>read(page.replace(extra,""),s),/Could not reverify/u);
  assert.throws(()=>read(page.replace("Julafton 24/12","Juldagen 24/12")),/Ambiguous Ystad/u);
});
