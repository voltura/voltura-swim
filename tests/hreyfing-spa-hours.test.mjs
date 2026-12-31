import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hreyfingForRefresh,hreyfingPosterUrl,parseHreyfingHours } from "../scripts/hreyfing-spa-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="is-hreyfing-spa");
const route=hreyfingForRefresh();
const time=new Date("2026-12-31T01:36:00Z");
const source={url:route.url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/hreyfing-spa-hours-2026-12-31.html",import.meta.url),"utf8");
const holiday=readFileSync(new URL("./fixtures/hreyfing-holiday-2026-12-31.html",import.meta.url),"utf8");
const bytes=readFileSync(new URL("./fixtures/hreyfing-holiday-2026-12-31.webp",import.meta.url));
const pages=new Map([[route.url,html],[route.extraUrl,holiday],[hreyfingPosterUrl,bytes]]);
const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:snapshot,now,report:()=>{},
  download:async address=>{if(p.has(address))return p.get(address);throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(!p.has(address))throw Error("unrelated");
    return Object.defineProperty(new Response(p.get(address),{headers:{"content-type":address===hreyfingPosterUrl?"image/webp":"text/html"}}),"url",{value:address});
  },
});
test("Hreyfing Spa distinguishes actual spa hours, the dated holiday image and unconfirmed admission",async()=>{
  assert.equal(route.destination(current,current.sections[0]),true);
  assert.equal(route.owns(current.sections[0],source),true);
  const result=await run(snapshot,pages,time),s=result.facilities[0].sections[0],[pool,entry]=s.hours;
  assert.equal(s.sources.hours.checkedAt,time.toISOString());
  assert.deepEqual(s.sources.specialHours,{url:route.extraUrl,checkedAt:time.toISOString()});
  assert.equal(pool.facilityOnly,true);
  assert.deepEqual(hoursFor(s,pool,"2026-12-26","is"),[{start:600,end:900}]);
  assert.equal(hoursFor(s,entry,"2026-12-26","is"),null);
  for(const date of ["2026-12-24","2026-12-31","2027-01-01"]){
    assert.deepEqual(hoursFor(s,pool,date,"is"),[]);
    assert.deepEqual(hoursFor(s,entry,date,"is"),[]);
  }
  assert.deepEqual(hoursFor(s,pool,"2027-01-05","is"),[{start:420,end:1140}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-09","is"),[{start:540,end:1080}]);
  assert.equal(hoursFor(s,pool,"2027-02-01","is"),null);
  assert.equal(publicHoursFor(s,pool,"2027-01-05"),null);
  assert.equal(route.owns(s,source),true);
  assert.deepEqual(s.pools,current.sections[0].pools);
  const next=new Date("2027-01-01T10:00:00Z");
  const refreshed=await run(result,pages,next);
  assert.equal(refreshed.facilities[0].sections[0].sources.hours.checkedAt,next.toISOString());
  const changed=Buffer.from(bytes);changed[30]^=1;
  const failed=await run(result,new Map([[route.url,html],[route.extraUrl,holiday],[hreyfingPosterUrl,changed]]),next);
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].sources.specialHours,s.sources.specialHours);
});
test("Hreyfing rejects other venues, changed schedules, hidden and changed holiday images",()=>{
  assert.throws(()=>parseHreyfingHours(html,source,"another-spa",{html:holiday,bytes}));
  assert.throws(()=>parseHreyfingHours(html,source,route.slug,{html:holiday,bytes:Buffer.alloc(10)}));
  assert.throws(()=>parseHreyfingHours(html,source,route.slug,{html:holiday.replace('alt="Opnunartími yfir hátíðarnar"','hidden alt="Opnunartími yfir hátíðarnar"'),bytes}));
  assert.throws(()=>parseHreyfingHours(html.replace("Opnunartími spa","Nýr opnunartími"),source,route.slug,{html:holiday,bytes}));
});
