import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { roykenbadetJanuaryRoute } from "../scripts/norwegian-roykenbadet-hours.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import fixture from "./fixtures/roykenbadet-january-2026-12-31/facility.json" with {type:"json"};
const html=read(new URL("./fixtures/roykenbadet/operator-hours.html",import.meta.url),"utf8"),
  now=new Date("2026-12-31T05:34:00Z");
test("Røykenbadet rechecks the ordinary January season without claiming yearless Christmas rows",()=>{
  const f=structuredClone(fixture),s=f.sections[0],route=roykenbadetJanuaryRoute(f,now),source={url:route.url(f.id),checkedAt:now.toISOString()};
  assert.equal(route.matches(f,s),true);
  assert.equal(nordicRoute("no",f,now,false).norwegian.through,route.through);
  assert.equal(route.matches(f,{...s,address:"Different venue"}),false);
  assert.equal(route.matches(f,{...s,hours:[...s.hours,{kind:"swim"}]}),false);
  assert.throws(()=>route.parse(html.replace("bassengene 15 min","bassengene 30 min"),source,f.id),/changed/u);
  const p=route.parse(html,source,f.id);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(route.matches(f,s),true);
  assert.equal(hoursFor(s,s.hours[0],"2026-12-31","no"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-01","no"),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02","no"),[{start:540,end:1065}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05","no"),[{start:390,end:1245}]);
  assert.equal(hoursFor(s,s.hours[1],"2027-01-02","no"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-02-01","no"),null);
});
