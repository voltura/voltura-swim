import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { publicProgrammes } from "../scripts/norwegian-public-programmes.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import facility from "./fixtures/ulstein-current-2026-12-31/facility.json" with {type:"json"};
const route=publicProgrammes.find(p=>p.id===facility.id);
const primary=read(new URL("./fixtures/ulstein-current-2026-12-31/holiday.html",import.meta.url),"utf8"),
  ordinary=read(new URL("./fixtures/ulstein-current-2026-12-31/ordinary.html",import.meta.url),"utf8");
const now="2026-12-31T04:30:00Z",source={url:route.url(facility.id),checkedAt:now};
test("Ulstein confirms current Christmas and January public schedules with partial pool availability",()=>{
  const f=structuredClone(facility),s=f.sections[0],prior=structuredClone(s);
  assert.equal(route.matches(f,s),true);
  assert.equal(nordicRoute("no",f,new Date(now),false).norwegian,route);
  const updated=route.parse(primary,source,f.id,ordinary);
  assert.equal(updated.hours[0].validTo,"2027-01-31");
  assert.ok(updated.hours[0].notes.some(n=>n.includes("1–2 symjebaner")));
  assert.deepEqual(updated.hours[0].week,prior.hours[0].week);
  assert.deepEqual(updated.exceptions,prior.exceptions);
  assert.equal(updated.hours.length,1);
  assert.equal(updated.hours[0].facilityOnly,true);
  s.hours=updated.hours;s.exceptions=updated.exceptions;s.sources={...s.sources,hours:source,hoursSupplement:updated.hoursSupplement};
  assert.equal(route.matches(f,s),true);
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  assert.deepEqual(s.amenities,prior.amenities);
  for(const [a,b] of [[primary.replace("STENGT","OPE"),ordinary],
    [primary,ordinary.replace("13.30","14.30")],[primary,ordinary+'<aside role="alert">Stengt</aside>']]) {
    assert.throws(()=>route.parse(a,source,f.id,b),/needs review|need review/u);
  }
  assert.throws(()=>route.parse(primary,{...source,checkedAt:"2027-02-01T04:00:00Z"},f.id,ordinary),/edition/u);
  s.exceptions.push({from:"2027-01-04",to:"2027-01-04",kind:"swim",intervals:[]});
  assert.equal(route.matches(f,s),false);
  assert.equal(route.matches({...f,operator:"Another operator"},prior),false);
});
