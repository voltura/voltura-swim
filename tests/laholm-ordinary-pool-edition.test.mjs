import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="folkhalsocentrum-laholm");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table=(name,cells)=>"<table><caption>"+name+"</caption>"+
  days.map(day=>"<tr><td>"+day+"</td>"+cells+"</tr>").join("")+"</table>";
const html="<main><p>Till och med 20 december.</p>"+table("Bassänger","<td>08.00–18.00</td><td>12.00–18.00</td>")+
  table("Friskvårdsgym","<td>08.00–20.00</td>")+
  "<p>21 december 2026 – 10 januari 2027</p><table><caption>Jullovsschema</caption>"+
  "<tr><td>21/12</td><td>Måndag</td><td>10.00–16.00</td></tr>"+
  "<tr><td>10/1</td><td>Söndag</td><td>10.00–16.00</td></tr></table></main>";
const parse=source=>parseRegistered(venue,source,source,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
test("Laholm retains dated holiday swim but does not extend an expired ordinary pool schedule",()=>{
  const section=parse(html);
  const swimming=section.hours.filter(g=>g.kind==="swim"), gym=section.hours.find(g=>g.kind==="gym");
  assert(swimming.every(g=>g.validTo==="2026-12-20"));
  assert.deepEqual(hoursFor(section,swimming[0],"2027-01-10"),[{start:600,end:960}]);
  assert(swimming.every(g=>hoursFor(section,g,"2027-01-11")===null));
  assert.deepEqual(hoursFor(section,gym,"2027-01-11"),[{start:480,end:1200}]);
  assert.throws(()=>parse(html.replace("20 december.","19 december.")),/ordinary pool end date/);
});

