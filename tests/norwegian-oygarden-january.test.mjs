import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { oygardenJanuaryRoute } from "../scripts/norwegian-oygarden-january.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import facilities from "./fixtures/oygarden-january-2026-12-31/facilities.json" with {type:"json"};
const pool=read(new URL("./fixtures/oygarden-january-2026-12-31/oygarden.html",import.meta.url),"utf8"),
  school=read(new URL("./fixtures/oygarden-january-2026-12-31/oygarden-school.html",import.meta.url),"utf8");
const now=new Date("2026-12-31T05:34:00Z");
for (const [id,day,expected] of [
  ["no-agotnes","2027-01-05",[{start:1050,end:1230}]],
  ["no-hjeltefjorden-arena-svommehall","2027-01-06",[{start:1020,end:1245}]],
  ["no-straume-terapibad","2027-01-08",[{start:960,end:1185}]],
]) test(id+" restores only the verified school-calendar programme",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0],route=oygardenJanuaryRoute(f,now),source={url:route.url(id),checkedAt:now.toISOString()};
  assert.equal(route.matches(f,s),true);
  assert.equal(nordicRoute("no",f,now,false).norwegian.extraUrl,route.extraUrl);
  assert.equal(route.matches(f,{...s,address:"Other"}),false);
  assert.throws(()=>route.parse(pool,source,id,undefined));
  assert.throws(()=>route.parse(pool.replace("</body>","<aside role=alert>Stengt i dag</aside></body>"),source,id,school),/changed/u);
  assert.throws(()=>route.parse(pool.replace("15 minutt","30 minutt"),source,id,school),/changed/u);
  assert.throws(()=>route.parse(pool,source,id,school.replace("01.01.2027","02.01.2027")),/changed/u);
  const p=route.parse(pool,source,id,school),admission=structuredClone(s.admission),sources={...s.sources,hours:source,hoursSupplement:p.hoursSupplement};
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(route.matches(f,s),true);
  const h=d=>hoursFor(s,s.hours[0],d,"no");
  assert.deepEqual(h("2026-12-31"),[]);assert.deepEqual(h("2027-01-01"),[]);
  assert.equal(h("2027-01-02"),null);assert.equal(h("2027-01-03"),null);
  assert.deepEqual(h(day),expected);assert.equal(hoursFor(s,s.hours[1],day,"no"),null);
  assert.equal(h("2027-01-29"),null);assert.equal(h("2027-02-01"),null);
  assert.deepEqual(s.admission,admission);
  s.exceptions.push({from:"2027-01-19",to:"2027-01-19",kind:"swim",intervals:[]});
  assert.equal(route.matches(f,s),false);
});
