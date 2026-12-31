import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {parseKragero2027,kragero2027Route} from "../scripts/norwegian-kragero-2027.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import facility from "./fixtures/kragero-2027-2026-12-31/facility.json" with {type:"json"};
const id=facility.id, source={url:"https://www.krageroresort.no/spa",checkedAt:"2026-12-31T03:54:00Z"};
const html=read(new URL("./fixtures/kragero-2027-2026-12-31/hours.html",import.meta.url),"utf8");
test("Kragerø changes to 19:00 from January on Sunday through Thursday without claiming holiday or booking inventory",()=>{
  const result=parseKragero2027(html,source,id),[old,next]=result.hours;
  assert.equal(old.validTo,"2026-12-31");assert.equal(next.validFrom,"2027-01-01");assert.equal(next.validTo,"2027-01-31");
  assert.deepEqual(next.week.map(x=>x[1].end),[1140,1140,1140,1140,1260,1320,1140]);
  assert.equal(next.week[5][1].restricted,true);assert.equal(next.week[5][1].note,"18-årsgrense.");
  assert.deepEqual(old.week,facility.sections[0].hours[0].week);assert.deepEqual(result.exceptions,facility.sections[0].exceptions);
  assert.match(next.notes[0],/100 kr/u);assert.equal(next.week[0][0].publicBookable,undefined);
  assert.throws(()=>parseKragero2027(html.replace("07:00–19:00","07:00–20:00"),source,id),/changed/u);
  assert.throws(()=>parseKragero2027(html.replace("1. JANUAR 2027","1. FEBRUAR 2027"),source,id),/changed/u);
});
test("Kragerø route retains independent dates, booking policy and different venues",()=>{
  const f=structuredClone(facility),s=f.sections[0],now=new Date(source.checkedAt),route=kragero2027Route(f,now);
  assert.equal(route.matches(f,s),true);assert.equal(nordicRoute("no",f,now,false).norwegian.parse,parseKragero2027);
  const updated=parseKragero2027(html,source,id);s.hours=updated.hours;s.exceptions=updated.exceptions;s.sources.hours=source;
  assert.equal(route.matches(f,s),true);s.exceptions.push({from:"2027-01-12",to:"2027-01-12",intervals:[]});assert.equal(route.matches(f,s),false);
  assert.equal(kragero2027Route(f,new Date("2027-02-01T04:00:00Z")),undefined);
});
