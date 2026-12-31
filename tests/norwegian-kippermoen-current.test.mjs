import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { kippermoenCurrentRoute,parseKippermoenCurrent } from "../scripts/norwegian-kippermoen-current.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import fixture from "./fixtures/kippermoen-current-2026-12-31/facility.json" with {type:"json"};
const f=structuredClone(fixture),s=f.sections[0],now=new Date("2026-12-31T04:50:00Z"),r=kippermoenCurrentRoute(f,now),source={url:r.url(f.id),checkedAt:now.toISOString()};
const pool=read(new URL("./fixtures/kippermoen-current-2026-12-31/menu.html",import.meta.url),"utf8"),
  parent=read(new URL("./fixtures/kippermoen-current-2026-12-31/owner.html",import.meta.url),"utf8");
test("Kippermoen's operator opening menu proves the ordinary pool week, not the gym hours, and retains planning closures",()=>{
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("no",f,now,false).norwegian.extraUrl,r.extraUrl);
  const p=parseKippermoenCurrent(pool,source,f.id,parent),copy=structuredClone(f),section=copy.sections[0];
  Object.assign(section,{hours:p.hours,exceptions:p.exceptions,sources:{...section.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[copy]}),true);
  assert.equal(r.matches(copy,section),true);
  assert.deepEqual(section.amenities,s.amenities);
  const h=d=>hoursFor(section,section.hours[0],d,"no");
  assert.deepEqual(h("2026-12-31"),[]);
  assert.deepEqual(h("2027-01-02"),[{start:720,end:1020}]);
  assert.deepEqual(h("2027-01-04"),[]);
  assert.deepEqual(h("2027-01-05"),[]);
  assert.deepEqual(h("2027-01-08"),[{start:960,end:1140}]);
  assert.deepEqual(h("2027-01-12"),[{start:960,end:1140},{start:1140,end:1200,restricted:true,note:"Trimsvøm"}]);
  assert.equal(hoursFor(section,section.hours[1],"2027-01-12","no"),null);
  assert.equal(h("2027-02-01"),null);
  for(const [a,b] of [[pool.replace("16.00–19.00 (Trimsvøm 19-20)","16.00–20.00"),parent],
      [pool.replace('style="display:flex"','style="display:none"'),parent],
      [pool.replace("27.12-30.12","27.12-31.12"),parent],
      [pool,parent.replace("1774621153","1774621154")]]) {
    assert.throws(()=>parseKippermoenCurrent(a,source,f.id,b),/needs review/u);
  }
  section.exceptions.push({from:"2027-01-08",to:"2027-01-08",kind:"swim",intervals:[]});assert.equal(r.matches(copy,section),false);
});
