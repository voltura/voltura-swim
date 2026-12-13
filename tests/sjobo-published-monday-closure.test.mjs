import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="sjobo-simanlaggning");
const h="<main><h1>Öppettider och aktiviteter vecka 51</h1><table>"+
  "<tr><th>Dag</th><th>Entré</th><th>Stora</th><th>Multi</th><th>Barn</th></tr>"+
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(day=>"<tr><td>"+day+"</td>"+"<td>10.00–18.00</td>".repeat(4)+"</tr>").join("")+"</table>"+
  "<p>Entrén till simanläggningen stänger 30 minuter innan. Bassängerna stänger 15 minuter innan.</p></main>";
const holiday=(monday, header="Aktiviteter") => "<title>Jullov 2026 - Sjöbo kommun</title><main><table>"+
  "<tr><th>Dag</th><th>Öppettider</th><th>"+header+"</th></tr>"+
  "<tr><td>Måndag</td><td>"+monday+"</td><td>Stängt</td></tr>"+
  "<tr><td>Lördag</td><td>19/12 10.00–16.00</td><td></td></tr>"+
  "<tr><td>Söndag</td><td>10/1 10.00–16.00</td><td></td></tr></table></main>";
const parse=html=>parseRegistered(venue,'<meta name="DC.modified" content="2026-12-10">'+h,html,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
test("Only verified Mondays within the Sjöbo Christmas table are all closed",()=>{
  const section=parse(holiday("Stängt"));
  const monday=["2026-12-21","2026-12-28","2027-01-04"];
  assert.deepEqual(section.exceptions.filter(x=>monday.includes(x.from)).map(x=>x.from),monday.flatMap(d=>Array(5).fill(d)));
  for(const d of monday) assert(section.hours.every(group=>hoursFor(section,group,d)?.length===0));
  assert(section.exceptions.some(x=>x.from==="2027-01-10"&&x.intervals?.length));
  assert(!section.exceptions.some(x=>x.from==="2027-01-11"));
  assert(!parse(holiday("10.00–16.00")).exceptions.some(x=>monday.includes(x.from)));
  assert(!parse(holiday("Stängt","Kurser")).exceptions.some(x=>monday.includes(x.from)));
});

