import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { lehtimakiPublicAccess as route } from "../scripts/fi-lehtimaki-public-access.mjs";
import fixture from "./fixtures/fi-lehtimaki-public-2026-12-31/facility.json" with {type:"json"};
const html=read(new URL("./fixtures/fi-lehtimaki-public-2026-12-31/pool.html",import.meta.url),"utf8");
const now=new Date("2026-12-31T06:00:00Z");
const source={url:route.url,checkedAt:now.toISOString()};
test("Lehtimäen Opisto verifies no public swim, preserving internal use and rental enquiry",()=>{
  const f=structuredClone(fixture),s=f.sections[0];
  assert.equal(route.matches(f,s),true);
  const result=route.parse(html,source,f.id);
  assert.equal(route.ownsPrevious(s,result,now),true);
  const priorPrices=structuredClone(s.admission),priorBooking=structuredClone(s.booking),vis=route.visitor(s,source);
  Object.assign(s,vis.fields,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,...vis.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(route.matches(f,s),true);assert.equal(route.ownsPrevious(s,result,now),true);
  assert.equal(s.reservationOnly,true);
  assert.equal(s.closure,undefined);
  assert.deepEqual(s.booking,priorBooking);assert.deepEqual(s.admission,priorPrices);
  assert.ok(s.hours[0].week.every(day=>day.length===0));
  assert.equal(availability(f,now,true,f.sections,{date:"2026-12-31",minute:720,localToday:"2026-12-31"}).kind,"closed");
  assert.equal(availability(f,now,true,f.sections,{date:"2027-02-01",minute:720,localToday:"2027-02-01"}).kind,"unconfirmed");
});
test("Lehtimäen Opisto rejects altered access, hidden proof, expiry and independent booking edits",()=>{
  const f=structuredClone(fixture),s=f.sections[0],result=route.parse(html,source,f.id);
  for(const changed of [html.replace("ei toistaiseksi ole","on taas"),html.replace('<table>','<table hidden>'),html.replace('Uimahalli</h2>','Uimahalli</h2><p>Yleisöuinti palautuu ensi viikolla.</p>')])
    assert.throws(()=>route.parse(changed,source,f.id),/changed/u);
  assert.throws(()=>route.parse(html,{...source,checkedAt:"2027-02-01T10:00:00Z"},f.id),/changed/u);
  s.booking.push({title:"Uusi varauspalvelu",url:"https://example.invalid/"});
  assert.equal(route.ownsPrevious(s,result,now),false);
});
