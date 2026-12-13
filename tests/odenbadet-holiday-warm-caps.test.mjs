import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="odenbadet");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table=(name,column,time)=>"<table><caption>"+name+"</caption><tr><th>Dag</th><th>"+column+"</th></tr>"+
  days.map(day=>"<tr><td>"+day+"</td><td>"+time+"</td></tr>").join("")+"</table>";
const html="<main>"+table("Reception","Reception","08.00–20.00")+
  table("Familjebadet","Familjebadet","08.00–20.00")+
  table("25-metersbassängen","Bassängen öppen","08.00–20.00")+
  table("Varmbassängen","Bad","09.00–11.00, 14.00–15.00, 16.30–18.00, 18.50–20.00")+
  "<div><h2>Stängda dagar</h2><p>Nyårsdagen</p><h3>10.00–17.00</h3><p>23 december, trettondagsafton, trettondedag jul</p></div></main>";
test("Odenbadet holiday limits preserve warm-pool timetable gaps",()=>{
  const section=parseRegistered(venue,html,html,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
  const warm=section.hours.find(g=>g.poolKind==="teaching");
  const regular=[{start:540,end:660},{start:840,end:900},{start:990,end:1080},{start:1130,end:1200}];
  const corrected=[{start:600,end:660},{start:840,end:900},{start:990,end:1020}];
  for(const date of ["2026-12-23","2027-01-05","2027-01-06"]) {
    assert.deepEqual(hoursFor(section,warm,date),corrected);
    assert.deepEqual(hoursFor(section,section.hours[1],date),[{start:600,end:1020}]);
  }
  assert.deepEqual(hoursFor(section,warm,"2027-01-07"),regular);
});

