import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {parseSolaCurrent,solaCurrentRoute} from "../scripts/norwegian-sola-current.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import facilities from "./fixtures/sola-current-2026-12-31/facilities.json" with {type:"json"};
const now="2026-12-31T04:05:00Z";
const venue=key=>structuredClone(facilities.find(f=>f.id.startsWith("no-"+key)));
const fixture=key=>read(new URL("./fixtures/sola-current-2026-12-31/"+key+".html",import.meta.url),"utf8");
const check=key=>{
  const f=venue(key),s=f.sections[0],source={url:s.website,checkedAt:now},route=solaCurrentRoute(f,new Date(now));
  assert.equal(route.matches(f,s),true);assert.equal(nordicRoute("no",f,new Date(now),false).norwegian.parse,parseSolaCurrent);
  const updated=parseSolaCurrent(fixture(key),source,f.id);
  s.hours=updated.hours;s.exceptions=updated.exceptions;s.sources.hours=source;
  assert.equal(route.matches(f,s),true);assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  return {f,s,source,updated};
};
test("Sola confirms public morning lap lanes only, continuous family sessions and the reopening date",()=>{
  const {f,s,source,updated}=check("solabadet"),[ordinary,morning]=s.hours;
  assert.deepEqual(ordinary.week[0].map(x=>[x.start,x.end,x.restricted??false]),[[930,1140,false],[1140,1260,true]]);
  assert.equal(morning.poolName,"Konkurransebasseng");assert.deepEqual(morning.week[0].map(x=>[x.start,x.end,x.restricted]),[[360,840,true]]);
  assert.deepEqual(s.exceptions,[{kind:"swim",from:"2026-12-24",to:"2027-01-01",intervals:[]}]);
  assert.match(updated.visitNoteReplacement.after,/to baner i konkurransebassenget åpne for publikum/u);
  assert.throws(()=>parseSolaCurrent(fixture("solabadet").replace("06:00–14:00","06:00–15:00"),source,f.id),/changed/u);
});
test("Dysjaland and Tananger publish distinct reopening and closure dates and ticket cutoffs",()=>{
  const d=check("dysjaland"),t=check("tananger");
  assert.deepEqual(d.s.hours[0].week[5],[]);assert.deepEqual(d.s.hours[0].week[1].map(x=>[x.start,x.end]),[[1020,1140],[1140,1260]]);
  assert.deepEqual(d.s.hours[1].week[1].map(x=>x.end),[1080,1200]);
  assert.ok(d.s.exceptions.some(e=>e.from==="2027-01-12"&&e.kind==="swim"&&!e.intervals.length));
  assert.ok(t.s.exceptions.some(e=>e.to==="2027-01-13"&&e.kind==="swim"&&!e.intervals.length));
  assert.deepEqual(t.s.hours[0].week[3].map(x=>[x.start,x.end]),[[1020,1140],[1140,1260]]);
  assert.throws(()=>parseSolaCurrent(fixture("tananger").replace("fylte 16 år","fylte 18 år"),t.source,t.f.id),/changed/u);
  d.s.exceptions.push({from:"2027-01-20",to:"2027-01-20",intervals:[]});assert.equal(solaCurrentRoute(d.f,new Date(now)).matches(d.f,d.s),false);
});
