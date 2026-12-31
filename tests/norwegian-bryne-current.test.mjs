import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyKarmoyBryneHours,applyKarmoyBryneFacts,karmoyBryneThrough,karmoyBryneVenue} from "../scripts/norwegian-karmoy-bryne.mjs";
import facility from "./fixtures/bryne-current-2026-12-31/facility.json" with {type:"json"};
const now="2026-12-31T04:15:00Z",next="2027-01-01T04:00:00Z";
const html=read(new URL("./fixtures/bryne-current-2026-12-31/b.html",import.meta.url),"utf8"),
  school={index:read(new URL("./fixtures/bryne-current-2026-12-31/schoolIndex.html",import.meta.url),"utf8"),digest:"fdcd9418e1bfcaafc25b1bec992b69936314dbd2ec56506e04fad2ed6b3babbf"};
test("Bryne confirms January reopening and the school-calendar closures through May",()=>{
  const f=structuredClone(facility),s=f.sections[0],prior=structuredClone(s);
  assert.equal(karmoyBryneVenue("no",f,s),"b");
  assert.equal(karmoyBryneThrough("b",now),"2027-05-31");
  assert.equal(applyKarmoyBryneHours("b",html,school,s,now),true);
  assert.equal(s.hours[0].validTo,"2027-05-31");assert.deepEqual(s.hours[0].week,prior.hours[0].week);
  assert.ok(s.exceptions.some(e=>e.from==="2026-12-23"&&e.to==="2027-01-04"&&e.kind==="swim"));
  assert.ok(s.exceptions.some(e=>e.from==="2027-02-15"&&e.to==="2027-02-19"&&e.kind==="swim"));
  assert.ok(s.exceptions.some(e=>e.from==="2027-03-22"&&e.to==="2027-03-30"&&e.kind==="swim"));
  assert.ok(s.exceptions.some(e=>e.from==="2027-05-06"&&e.to==="2027-05-07"&&e.kind==="swim"));
  assert.equal(s.hours[1].week[1],null);
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  assert.equal(applyKarmoyBryneHours("b",html,school,s,next),true);
  assert.throws(()=>applyKarmoyBryneHours("b",html,{...school,digest:"wrong"},s,"2027-01-01T04:30:00Z"),/school calendar changed/u);
  s.exceptions.push({from:"2027-01-06",to:"2027-01-06",intervals:[]});assert.equal(applyKarmoyBryneHours("b",html,school,s,"2027-01-01T04:30:00Z"),false);
});
test("Bryne's 70 NOK tariff is only published as current from 1 January",()=>{
  const f=structuredClone(facility),s=f.sections[0];
  const old=structuredClone(s.admission);
  applyKarmoyBryneFacts("b",html,s,now);assert.deepEqual(s.admission,old);
  assert.ok(s.visit.notes.some(n=>n.includes("01.01.2027: 70 kr")));
  assert.equal(applyKarmoyBryneFacts("b",html,s,next),true);
  assert.deepEqual(s.admission[0].prices,["Barn og vaksne 70 kr"]);assert.equal(s.admission[0].checkedAt,next);
  assert.ok(!s.visit.notes.some(n=>n.includes("01.01.2026: 65 kr")));
  assert.equal(isCatalogue({version:1,generatedAt:next,directories:[],facilities:[f]}),true);
  const independent=structuredClone(facility).sections[0];independent.admission=[{url:"https://another.example/prices",checkedAt:now,title:"Other",prices:["80 kr"],terms:[]}];
  applyKarmoyBryneFacts("b",html,independent,next);assert.equal(independent.admission[0].url,"https://another.example/prices");
});
