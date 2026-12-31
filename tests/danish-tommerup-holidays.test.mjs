import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tommerupRoute,parseTommerupHours } from "../scripts/danish-tommerup-holidays.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-fyrtaarn-tommerup-svoemmehal");
const time=new Date("2026-12-31T01:40:00Z");
const route=tommerupRoute(current,time);
const source={url:route.url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/tommerup-operator-2026-12-31.html",import.meta.url),"utf8");
const doc=readFileSync(new URL("./fixtures/tommerup-holidays-2026-12-31.html",import.meta.url),"utf8");
const pages=new Map([[route.url,html],[route.extraUrl,doc]]);
const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:snapshot,now,report:()=>{},
  download:async address=>{if(p.has(address))return p.get(address);throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(!p.has(address))throw Error("unrelated");
    return Object.defineProperty(new Response(p.get(address),{headers:{"content-type":"text/html"}}),"url",{value:address});
  },
});
test("Tommerup publishes the linked 2026–27 holiday edition but no invented ordinary timetable",async()=>{
  assert.equal(route.matches(current,current.sections[0]),true);
  const result=await run(snapshot,pages,time),f=result.facilities[0],s=f.sections[0],[pool,entry]=s.hours;
  assert.equal(s.sources.hours.checkedAt,time.toISOString());
  assert.deepEqual(s.sources.hoursSupplement,{url:route.extraUrl,checkedAt:time.toISOString()});
  assert.equal(route.matches(f,s),true);
  assert.deepEqual(hoursFor(s,pool,"2026-12-30","dk"),[{start:480,end:570},{start:780,end:960}]);
  for(const date of ["2026-12-31","2027-01-01"]){
    assert.deepEqual(hoursFor(s,pool,date,"dk"),[]);
    assert.deepEqual(hoursFor(s,entry,date,"dk"),[]);
  }
  assert.deepEqual(hoursFor(s,pool,"2027-01-02","dk"),[{start:420,end:720}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-03","dk"),[{start:840,end:1020}]);
  assert.equal(hoursFor(s,entry,"2027-01-02","dk"),null);
  assert.equal(publicHoursFor(s,pool,"2027-01-02"),null);
  assert.equal(hoursFor(s,pool,"2027-01-04","dk"),null);
  assert.deepEqual(s.pools,current.sections[0].pools);
  const next=new Date("2027-01-01T10:00:00Z");
  const failed=await run(result,new Map([[route.url,html],[route.extraUrl,doc.replace("07:00-12:00","07:00-13:00")]]),next);
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  const refreshed=await run(result,pages,next);
  assert.equal(refreshed.facilities[0].sections[0].sources.hours.checkedAt,next.toISOString());
});
test("Tommerup refuses changed or hidden dated evidence and a wrong venue",()=>{
  assert.throws(()=>parseTommerupHours(html,source,"another-venue",doc));
  assert.throws(()=>parseTommerupHours(html.replace("tab=t.0#heading","tab=t.1#heading"),source,current.id,doc));
  assert.throws(()=>parseTommerupHours(html,source,current.id,doc.replace("07:00-12:00","07:00-13:00")));
  assert.throws(()=>parseTommerupHours(html,source,current.id,doc.replace("<td>","<td hidden>")));
  assert.equal(tommerupRoute(current,new Date("2027-01-04T00:00:00Z")),undefined);
});
