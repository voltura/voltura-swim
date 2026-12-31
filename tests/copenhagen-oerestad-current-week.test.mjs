import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCopenhagenPool } from "../scripts/copenhagen-pool.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-oerestad-svoemmehal");
const time=new Date("2026-12-31T01:23:00Z");
const url=current.sections[0].website,source={url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/oerestad-week-2026-12-31.html",import.meta.url),"utf8");
test("Ørestad uses the current municipal week, not the pre-opening ordinary timetable",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,input,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async address=>{if(address!==url)throw Error("fixture only");return input;},fetchImpl:async address=>{
    if(address!==url)throw Error("unrelated");
    return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:address});
  }});
  const result=await run(snapshot,html,time),f=result.facilities[0],s=f.sections[0],[pool]=s.hours;
  assert.equal(s.sources.hours.url,url);assert.equal(s.sources.hours.checkedAt,time.toISOString());
  assert.equal(pool.facilityOnly,true);
  assert.deepEqual(hoursFor(s,pool,"2026-12-31","dk"),[{start:360,end:720}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-02","dk"),[{start:540,end:900}]);
  assert.equal(hoursFor(s,pool,"2027-01-07","dk"),null);
  assert.deepEqual(s.exceptions,current.sections[0].exceptions.filter(x=>x.from<"2026-12-28"));
  assert.deepEqual(s.closure,current.sections[0].closure);
  const failed=await run(result,html.replace("Torsdag","Unknown"),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,s.sources.hours);
});
test("Ørestad refuses hidden or wrong tables and pins municipal identity",()=>{
  assert.throws(()=>parseCopenhagenPool(html.replace("<table>","<table hidden>"),source),/hidden/u);
  assert.throws(()=>parseCopenhagenPool(html.replace("Ørestad Svømmehal | SvømKBH","Wrong"),source),/identity/u);
  assert.equal(nordicRoute("dk",current,time).copenhagen,true);
  assert.equal(nordicRoute("dk",{...current,municipalityCode:"159"},time).copenhagen,undefined);
});
