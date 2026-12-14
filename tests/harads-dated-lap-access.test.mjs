import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="harads-badhus"),today="2026-12-13";
const day=(date,start,end,description,name="Badhuset har öppet")=>({"@type":"Event",name,
 eventStatus:"https://schema.org/EventScheduled",startDate:date+"T"+start+":00+01:00",endDate:date+"T"+end+":00+01:00",description});
const days=[
 day("2026-12-13","11:30","14:30","Bassängen stänger 30 min innan stängning."),
 day("2026-12-15","17:00","20:00","Bassängen stänger 30 min innan stängning.Motionssim tisdag och torsdag 19.00-19.30."),
 day("2026-12-17","09:00","10:00","För personer över 18 år","Motionssim")];
const page='<div class="tribe-events"><input id="tribe-events-top-bar-date" value="'+today+'">'+days.map(row=>
  '<article><time class="tribe-events-calendar-list__event-datetime" datetime="'+row.startDate.slice(0,10)+'"></time>'+
  '<h3 class="tribe-events-calendar-list__event-title">'+row.name+'</h3></article>').join("")+
  '<script type="application/ld+json">'+JSON.stringify(days)+'</script></div>';
const run=html=>parseRegistered(venue,html,undefined,today,today+"T10:31:00Z").sections[0];
test("Harads uses an exact posted lap segment and does not infer a future opening",()=>{
  const section=run(page);
  assert.deepEqual(hoursFor(section,section.hours[0],"2026-12-15"),[{start:1020,end:1140}]);
  assert.deepEqual(hoursFor(section,section.hours[1],"2026-12-15"),[{start:1140,end:1170}]);
  assert.deepEqual(hoursFor(section,section.hours[1],"2026-12-17"),[{start:540,end:600,restricted:true,note:"Motionssim för personer över 18 år"}]);
  assert.deepEqual(hoursFor(section,section.hours[0],"2026-12-14"),[]);
  assert.equal(hoursFor(section,section.hours[1],"2026-12-18"),null);
  assert.throws(()=>run(page.replace("19.00-19.30","19.00-20.30")),/Conflicting Edefors/);
});
