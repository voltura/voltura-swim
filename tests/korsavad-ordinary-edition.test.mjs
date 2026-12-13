import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="korsavads-simhall");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const ordinary="<main><table><tr><th>Dag</th><th>Enbart motionssimning</th><th>Allmänt bad</th></tr>"+
 days.map(day=>"<tr><td>"+day+"</td><td>07.00–09.00</td><td>09.00–18.00</td></tr>").join("")+"</table>"+
 "<h2>Avvikande öppettider och stängda dagar:</h2><p>23 december: 06.30–14.00</p>"+
 "<h2>Stänger 30 maj för säsongen.</h2>";
const winter='<div class="sv-script-portlet"><h2>Ändrade öppettider - Jullov</h2></div><div class="env-collapse">'+
 "<p>2026, vecka 52</p><p>24/12 Stängt</p><p>2027, vecka 1</p><p>6/1 10.00–16.00</p></div>";
const later='<div class="sv-script-portlet"><h2>Ändrade öppettider - vecka</h2></div><div class="env-collapse">'+
 "<p>2027, vecka 25</p><p>23/6 10.00–16.00</p></div>";
test("Korsavad does not extend an undated ordinary exception into a later season",()=>{
  const html=ordinary+winter+later+"</main>";
  for(const date of ["2026-12-13","2027-12-13"]){
    const s=parseRegistered(venue,html,html,date,date+"T09:00:00Z").sections[0];
    assert(s.hours.every(g=>g.validTo==="2027-05-30"));
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-12-23"),null);
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06"),[{start:600,end:930}]);
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-06-23"),[{start:600,end:930}]);
    if(date==="2026-12-13")assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-23"),[{start:390,end:810}]);
  }
});

