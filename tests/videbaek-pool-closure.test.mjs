import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {videbaekClosureRoute,parseVidebaekClosure} from "../scripts/videbaek-pool-closure.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-kraftvaerket-videbaek-svoemmehal");
const time=new Date("2026-12-31T00:44:00Z");
const url=videbaekClosureRoute(current,time).url;
const source={url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/videbaek-closure-2026-12-31.html",import.meta.url),"utf8");

test("Videbæk exact current-day closure applies to the swimming hall only; no reopening date invented",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,input,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("fixture only");},
    fetchImpl:async address=>{
      if(address!==videbaekClosureRoute(current,now).url)throw Error("unrelated");
      return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:address});
    }});
  const result=await run(snapshot,html,time);
  const s=result.facilities[0].sections[0];
  assert.deepEqual(s.closure,{from:"2026-12-31",to:"2027-01-29",url,text:"Svømmehallen er lukket 31. december 2026 – 29. januar 2027. Åbningsdato derefter er ikke oplyst."});
  assert.equal(s.sources.status.url,url);assert.equal(s.sources.hours.checkedAt,""); assert.equal(s.hours.length,0);
  assert.ok(videbaekClosureRoute(current,time).matches(result.facilities[0],s));
  const failed=await run(result,html.replace('datetime="2027-01-29"','datetime="2027-01-28"'),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].closure,s.closure);
  assert.deepEqual(failed.facilities[0].sections[0].sources.status,s.sources.status);
});
test("Videbæk rejects stale cache, wrong facility, hidden or inconsistent closure; expires after Jan 29",()=>{
  for(const changed of [
    html.replace('datetime="2027-01-29"','datetime="2027-01-28"'),
    html.replace('data-facility-panel="401"','data-facility-panel="400"'),
    html.replaceAll('"validFrom":"2026-12-31"','"validFrom":"2026-12-15"'),
    html.replace('class="jvr-opening-hours__future"','class="jvr-opening-hours__future" hidden'),
    html.replace("I dag: Lukket","I dag: Åbent"),
  ]) assert.throws(()=>parseVidebaekClosure(changed,source,current.id));
  const later=new Date("2027-01-01T00:00:00Z");
  assert.throws(()=>parseVidebaekClosure(html,{url:videbaekClosureRoute(current,later).url,checkedAt:later.toISOString()},current.id),/date/u);
  assert.equal(videbaekClosureRoute(current,new Date("2027-01-30T00:00:00Z")),undefined);
});
