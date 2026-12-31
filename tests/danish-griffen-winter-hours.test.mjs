import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { griffenWinterProgramme,holbaekGriffenPools } from "../scripts/holbaek-griffen-hours.mjs";
import { hoursFor,plannedSwimWindows,availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
const id="dk-griffen",route=holbaekGriffenPools.find(x=>x.id===id);
const d=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const original=d.facilities.find(f=>f.id===id);
const source={url:route.url,checkedAt:"2026-12-31T17:21:00Z"};
const now=new Date(source.checkedAt);
const span=(start,end)=>({start,end});
test("Griffen New Year programme keeps booking-only admission and independent facts",()=>{
  const f=structuredClone(original),s=f.sections[0],p=griffenWinterProgramme(source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source}});
  const hours=day=>hoursFor(s,s.hours[0],day,"dk");
  assert.deepEqual(hours("2026-12-30"),[span(420,1200)]);
  assert.deepEqual(hours("2026-12-31"),[span(420,1020)]);
  assert.deepEqual(hours("2027-01-01"),[span(420,1200)]);
  assert.deepEqual(hours("2027-01-04"),[span(420,600),span(900,1200)]);
  assert.deepEqual(hours("2027-01-09"),[span(420,1200)]);
  assert.equal(hours("2027-02-01"),null);
  assert.equal(hoursFor(s,s.hours[1],"2027-01-01","dk"),null);
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2027-01-04",minute:450,duration:20}),[]);
  assert.notEqual(availability(f,now,true,[s],{date:"2027-01-04",minute:450,duration:20}).kind,"open");
  for(const key of ["amenities","admission","pools","visit","booking"])assert.deepEqual(s[key],original.sections[0][key]);
  assert.ok(isCatalogue({...d,facilities:[f]}));
});
test("Griffen rejects changed venue and unreviewed dates before downloading",async()=>{
 const f=structuredClone(original),s=f.sections[0];
 const fetchImpl=async()=>assert.fail("Unexpected network");
 s.address="Different address";
 await assert.rejects(route.collect({facility:f,section:s,source,fetchImpl}),/venue identity/u);
 await assert.rejects(route.collect({facility:original,section:original.sections[0],source:{...source,checkedAt:"2027-02-01T10:00:00Z"},fetchImpl}),/calendar edition/u);
});

test("a changed independent closure is never overwritten by Griffen winter revalidation",async()=>{
 const f=structuredClone(original),s=f.sections[0];
 const prior={url:route.url,checkedAt:"2026-12-30T00:00:00Z"};
 const p=griffenWinterProgramme(prior);
 Object.assign(s,{hours:p.hours,exceptions:[...p.exceptions,{kind:"swim",label:"Spa",from:"2027-01-04",to:"2027-01-04",intervals:[]}],sources:{...s.sources,hours:prior}});
 const copy=structuredClone(s);
 await assert.rejects(route.collect({facility:f,section:s,source,fetchImpl:async()=>assert.fail("Unexpected network")}),/independent hours/u);
 assert.deepEqual(s,copy);
});
