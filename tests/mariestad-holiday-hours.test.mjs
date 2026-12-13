import test from "node:test";
import assert from "node:assert/strict";
import { addDays, hoursFor, weekday } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="mariestads-badhus");
const weekdays=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const closed=new Set(["2026-12-24","2026-12-25","2026-12-26","2026-12-27","2026-12-31","2027-01-01","2027-01-06"]);
const changed=new Set(["2026-12-23","2026-12-30","2027-01-05"]);
const rows=[];
for(let day="2026-12-22";day<="2027-01-06";day=addDays(day,1)){
  const label=weekdays[weekday(day)]+" "+Number(day.slice(8))+" "+(day.slice(5,7)==="12"?"december":"januari")+": ";
  const changes="<ul><li>Stora bassängen: 06.30–09.00 Motionssim/vuxen. 11.00–15.30 Motionssim & Lek.</li>"+
    "<li>Mellanbassängen: 06.30–09.00 130 cm/vuxna. 11.00–15.30 80 centimeter.</li><li>Gym: 11.00–15.30.</li></ul>";
  rows.push("<li>"+label+(closed.has(day)?"stängt.":changed.has(day)?changes:"ordinarie öppettider.")+"</li>");
}
const page='<main><a aria-controls="group_0">Stora bassängen</a><div id="group_0"><h3>Öppettider</h3><ul><li>Måndag: 10.00–16.00 Motionssim och lek</li><li>Tisdag: 10.00–16.00 Motionssim och lek</li><li>Onsdag: 10.00–16.00 Motionssim och lek</li><li>Torsdag: 10.00–16.00 Motionssim och lek</li><li>Fredag: 10.00–16.00 Motionssim och lek</li><li>Lördag: 10.00–16.00 Motionssim och lek</li><li>Söndag: 10.00–16.00 Motionssim och lek</li></ul></div><a aria-controls="group_1">Mellanbassängen</a><div id="group_1"><h3>Öppettider</h3><ul><li>Måndag: 10.00–16.00 80 centimeter</li><li>Tisdag: 10.00–16.00 80 centimeter</li><li>Onsdag: 10.00–16.00 80 centimeter</li><li>Torsdag: 10.00–16.00 80 centimeter</li><li>Fredag: 10.00–16.00 80 centimeter</li><li>Lördag: 10.00–16.00 80 centimeter</li><li>Söndag: 10.00–16.00 80 centimeter</li></ul></div><a aria-controls="group_2">Bebisbassängen</a><div id="group_2"><h3>Öppettider</h3><ul><li>Måndag: 10.00–16.00</li><li>Tisdag: 10.00–16.00</li><li>Onsdag: 10.00–16.00</li><li>Torsdag: 10.00–16.00</li><li>Fredag: 10.00–16.00</li><li>Lördag: 10.00–16.00</li><li>Söndag: 10.00–16.00</li></ul></div><a aria-controls="group_3">Gymmet</a><div id="group_3"><h3>Öppettider</h3><ul><li>Måndag: 10.00–16.00</li><li>Tisdag: 10.00–16.00</li><li>Onsdag: 10.00–16.00</li><li>Torsdag: 10.00–16.00</li><li>Fredag: 10.00–16.00</li><li>Lördag: 10.00–16.00</li><li>Söndag: 10.00–16.00</li></ul></div><a data-env-collapse aria-controls="test_jul">Öppettider under jul och nyår</a><div id="test_jul">'+
  '<div class="sv-text-portlet-content"><ul>'+rows.join("")+'</ul></div></div><p>Uppdaterad: 11 december 2026</p></main>';
const parse=(html,today,prior)=>parseRegistered(venue,html,html,today,today+"T09:00:00Z",undefined,prior).sections[0];
test("Mariestad validates the holiday edition and keeps limited programme windows separate",()=>{
  const section=parse(page,"2026-12-13");
  assert.equal(section.exceptions.length,22);
  const at=(label,day)=>hoursFor(section,section.hours.find(h=>h.label===label),day);
  assert.deepEqual(at("Bad och lek","2026-12-24"),[]);
  assert.deepEqual(at("Motionssim","2027-01-05").map(x=>[x.start,x.end,!!x.restricted]),[[390,540,true],[660,930,false]]);
  assert.equal(at("Plaskbassäng","2027-01-05"),null);
  assert.equal(parse(page,"2027-01-07").exceptions.length,0);
  assert.throws(()=>parse(page.replace("Tisdag 5 januari","Onsdag 5 januari"),"2026-12-13"),/Ambiguous/);
});

test("Retain exact holiday rows and their timestamps on disappearance",()=>{
  const prior=parse(page,"2026-12-13");
  const missing=page.replace("Öppettider under jul och nyår","Archived");
  const retained=parse(missing,"2026-12-27",prior);
  assert.deepEqual(retained.exceptions,prior.exceptions);
  assert.equal(retained.sources.hours.checkedAt,prior.sources.hours.checkedAt);
  assert.deepEqual(hoursFor(retained,retained.hours[0],"2026-12-27"),[]);
  assert.equal(parse(missing,"2027-01-07",prior).exceptions.length,0);
});

test("A January CMS update cannot certify regular holiday hours on cold starts",()=>{
  const html=page.replace("11 december 2026","1 januari 2027");
  const noPrior=parse(html,"2027-01-01");
  assert.equal(hoursFor(noPrior,noPrior.hours[0],"2027-01-01"),null);
  const prior=parse(page,"2026-12-13");
  const restored=parse(html,"2027-01-01",prior);
  assert.deepEqual(hoursFor(restored,restored.hours[0],"2027-01-01"),[]);
});
