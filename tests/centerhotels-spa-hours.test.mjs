import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {centerHotelsSpasForRefresh,fetchCenterHotelsSpaHub,centerHotelsSpaHub} from "../scripts/centerhotels-spa-hours.mjs";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {plannedSwimWindows} from "../src/availability.ts";

const routes=centerHotelsSpasForRefresh();
const site=route=>structuredClone(seed.facilities.find(f=>f.id==="is-"+route.slug));
const now=new Date("2026-12-31T15:50:00Z");
test("Center Hotels spa exact venue identities and incumbent booked/unknown opening programme only",()=>{
  assert.equal(routes.length,3);
  for(const a of routes){
    const f=site(a),s=f.sections[0],source={url:a.url,checkedAt:now.toISOString()};
    assert.ok(a.destination(f,s));
    assert.ok(a.owns(s,source));
    assert.ok(icelandPools.some(r=>r.id===f.id&&r.url===a.url));
    for(const mutate of [
      (f)=>{f.operator="Other";},(_f,s)=>{s.address="Other address";},
      (_f,s)=>{s.reservationOnly=!s.reservationOnly;},(_f,s)=>{s.website+="?other";},
    ]){const bad=site(a);mutate(bad,bad.sections[0]);assert.equal(a.destination(bad,bad.sections[0]),false);}
    for(const mutate of [
      s=>{s.sources.hours.url="https://another.example/";},
      s=>{s.exceptions.push({from:"2027-01-03",to:"2027-01-03",intervals:[]});},
      s=>{s.sources.specialHours=source;},
    ]){const bad=structuredClone(s);mutate(bad);assert.equal(a.owns(bad,source),false);}
    assert.throws(()=>a.parse("<html></html>",source,a.slug,"<html></html>"));
  }
});

test("Center Hotels live official hub and details yield facility-only daily 07–22, unknown entry and holidays",{
  skip:process.env.IS_CENTERHOTELS_SPA_LIVE!=="1",
},async()=>{
  const extra=await fetchCenterHotelsSpaHub(),sourceAt=new Date().toISOString();
  for(const a of routes){
    const response=await fetch(a.url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
    assert.equal(response.status,200);
    const html=await response.text(),source={url:a.url,checkedAt:sourceAt};
    const parsed=a.parse(html,source,a.slug,extra);
    const s=site(a).sections[0],p={...s,...parsed,sources:{...s.sources,hours:source}};
    assert.deepEqual(parsed.hours[0].week,Array.from({length:7},()=>[{start:420,end:1320}]));
    assert.equal(parsed.hours[0].facilityOnly,true);
    assert.deepEqual(parsed.hours[0].source,{url:centerHotelsSpaHub,checkedAt:sourceAt});
    assert.ok(parsed.hours[1].week.every(day=>day===null));
    assert.ok(parsed.exceptions.every(x=>x.unconfirmed));
    assert.deepEqual(plannedSwimWindows(p,parsed.hours[0],new Date(sourceAt),{date:"2027-01-03",minute:800,duration:20}),[]);
    assert.ok(a.owns(p,{url:a.url,checkedAt:new Date(Date.parse(sourceAt)+1).toISOString()}));
    assert.throws(()=>a.parse(html,source,a.slug,extra.replace("07:00 - 22:00","08:00 - 22:00")),/changed/);
    assert.throws(()=>a.parse(html,source,a.slug,extra.replace("Heilsulindirnar okkar","Other")),/changed/);
    assert.throws(()=>a.parse(html,{url:a.url,checkedAt:"2027-02-01T10:00:00Z"},a.slug,extra),/destination/);
  }
  const realNow=new Date(sourceAt),snapshot={...seed,facilities:routes.map(site)};
  const result=await refreshNordicCatalogue(snapshot,{now:realNow,report:()=>{}});
  for(const a of routes){
    const section=result.facilities.find(f=>f.id==="is-"+a.slug).sections[0];
    assert.equal(section.sources.hours.checkedAt,sourceAt);
    assert.equal(section.hours[0].facilityOnly,true);
    assert.equal(section.hours[0].source.url,centerHotelsSpaHub);
    assert.equal(Boolean(section.reservationOnly),Boolean(site(a).sections[0].reservationOnly));
  }
  const health=await collectionHealth(result,realNow);
  assert.equal(health.summary.hoursWithoutRoute.length,0);
  assert.equal(health.queue.filter(x=>x.field==="hours"&&x.action==="missing-programme").length,0);
});
