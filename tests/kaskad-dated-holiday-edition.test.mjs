import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="badhuset-kaskad");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const ordinary='<main><div class="pagecontent"><ul><li>Uppstigning ur bassängen 30 minuter före badhusets stängning.</li></ul>'+
  '<table>'+days.map(day=>'<tr><td>'+day+'</td><td>08.00–20.00</td></tr>').join("")+'</table>';
const holiday="<h2>Öppettider under jul-, nyårs- och trettondagshelgerna</h2>"+
  "<p>21 december–6 januari 2027 har Kaskad öppet klockan 10.00–16.00 varje dag förutom på julafton och juldagen samt nyårsafton och nyårsdagen, då det är stängt.</p>"+
  "<p>Från och med 7 januari 2027 gäller våra ordinarie öppettider.</p>";
const parse=(part,prior)=>{
  const html=ordinary+part+"</div></main>";
  return parseRegistered(venue,html,html,"2026-12-13","2026-12-13T09:00:00Z",undefined,prior).sections[0];
};
test("Kaskad honors explicit Christmas closures and water-out cutoff within the dated holiday edition",()=>{
  const section=parse(holiday),g=section.hours[0];
  assert.equal(section.exceptions.length,17);
  for(const d of ["2026-12-24","2026-12-25","2026-12-31","2027-01-01"])assert.deepEqual(hoursFor(section,g,d),[]);
  assert.deepEqual(hoursFor(section,g,"2027-01-06"),[{start:600,end:930}]);
  assert.deepEqual(hoursFor(section,g,"2027-01-07"),[{start:480,end:1170}]);
  assert.throws(()=>parse(holiday.replace("7 januari","8 januari")),/Conflicting Kaskad/);
  assert.throws(()=>parse("",section),/Previously published Kaskad/);
});

