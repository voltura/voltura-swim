import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import {importRegistered, parseRegistered} from "../scripts/registered.mjs";
import {hoursFor, publicHoursFor} from "../src/availability.ts";

const venue = venues.find(v => v.id === "burea-badhus");
const dates = ["måndag 21 december", "tisdag 22 december", "onsdag 23 december", "torsdag 24 december",
  "fredag 25 december", "lördag 26 december", "söndag 27 december"];
const make = (firstInfo = "") => {
  const openingHours = dates.map((date,i)=> ({
    date,isToday:i === 0,time: [
      "Stora bassängen: 09:00-18:30, Vattenträning 18:30-19:15, Barnpoolen 07:00-18:30",
      "Stora bassängen: 09:00-19:00, Barnbassängen: 07:00-19:00",
      "Stora bassängen: 09:00-11:00",
      "Stängt","Stängt","Stängt","Stängt",
    ][i],info: [firstInfo,"","Barnbassängen: 07:00-11:00"][i] ?? "",
  }));
  const items = [{name: venue.groups[0].calendar,openingHours}, {
    name: venue.groups[1].calendar,
    openingHours: openingHours.map((row,i)=>({...row,time:i === 0 ? "07:00-09:00" : "Stängt", info:""})),
  }];
  return '<main><script type="application/json" data-id="app_data_test">'+JSON.stringify({items})+'</script></main>';
};
const parse = html => parseRegistered(venue,html,undefined,"2026-12-21","2026-12-21T11:00:00Z").sections[0];

test("Bureå keeps child-only holiday hours out of the public main-pool timetable", () => {
  const s = parse(make("Barnbassängen: 07:00-18:30"));
  const get = label => s.hours.find(g=>g.label === label);
  const date = "2026-12-21";
  assert.deepEqual(publicHoursFor(s,get("Allmänt bad"),date),[{start:540,end:1110}]);
  assert.deepEqual(publicHoursFor(s,get("Motionssim"),date),[{start:420,end:540}]);
  assert.deepEqual(publicHoursFor(s,get("Barnbassängen"),date).filter(slot => !slot.restricted),[]);
  assert.deepEqual(hoursFor(s,get("Barnbassängen"),date),[{start:420,end:1110,restricted:true,note:venue.groups[0].childPoolRestriction}]);
  for (const later of ["2026-12-22","2026-12-23"]) {
    assert.equal(publicHoursFor(s,get("Allmänt bad"),later)[0].start,540);
    assert.equal(hoursFor(s,get("Barnbassängen"),later)[0].start,420);
  }
  assert.deepEqual(hoursFor(s,get("Barnbassängen"),"2026-12-24"),[]);
});

test("Bureå refuses conflicting or malformed child-pool clocks instead of exposing them as unrestricted", () => {
  assert.throws(()=>parse(make("Barnbassängen: 08:00-18:30")),/Conflicting Bureå/u);
  assert.throws(()=>parse(make().replace("Barnpoolen 07:00-18:30","Barnpoolen 07:00")),/Unclear Bureå/u);
});

test("Bureå reads a child-pool clock followed by the separate no-water-exercise note", () => {
  const page=make().replace("Barnbassängen: 07:00-11:00","Barnpoolen: 07:00-11:00, OBS! Ingen vattenträning");
  const s=parse(page);
  const target="2026-12-23";
  const get=label=>s.hours.find(g=>g.label===label);
  assert.deepEqual(hoursFor(s,get("Allmänt bad"),target),[{start:540,end:660}]);
  assert.deepEqual(hoursFor(s,get("Barnbassängen"),target),
    [{start:420,end:660,restricted:true,note:venue.groups[0].childPoolRestriction}]);
  assert.throws(()=>parse(page.replace("OBS! Ingen vattenträning","övriga tider obekräftade")),/Unclear Bureå/u);
});

test("Bureå keeps the preceding pool and lap snapshot if a live programme is incomplete", async () => {
  const day="2026-12-21", previousStamp=day+"T08:00:00Z", nextStamp=day+"T09:00:00Z";
  const verified=make("Barnbassängen: 07:00-18:30");
  const prior=parseRegistered(venue,verified,undefined,day,previousStamp);
  const missing=verified.replace('"info":"Barnbassängen: 07:00-11:00"','"info":""');
  const duplicate=verified.replace('"date":"söndag 27 december"','"date":"lördag 26 december"');
  assert.throws(()=>parseRegistered(venue,missing,undefined,day,nextStamp,undefined,prior.sections[0]),
    /Missing previously verified Bureå/u);
  assert.throws(()=>parse(duplicate),/Repeated Bureå/u);
  const attempt=async(name,run)=>{
    if(name!==venue.name) return;
    try{return await run();}catch{return undefined;}
  };
  for (const fetchOfficial of [async()=>missing, async()=>{throw new Error("HTTP 503");}]) {
    const next=(await importRegistered(fetchOfficial,attempt,{facilities:[prior]},nextStamp,day)).find(f=>f.id===venue.id).sections[0];
    assert.deepEqual(next.hours,prior.sections[0].hours);
    assert.deepEqual(next.exceptions,prior.sections[0].exceptions);
    assert.deepEqual(next.sources.hours,prior.sections[0].sources.hours);
  }
});
