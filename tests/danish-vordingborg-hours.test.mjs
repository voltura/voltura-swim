import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { vordingborgRoute,parseVordingborgHours } from "../scripts/danish-vordingborg-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-dgi-huset-vordingborg");
const time=new Date("2026-12-31T01:44:00Z");
const route=vordingborgRoute(current,time);
const source={url:route.url,checkedAt:time.toISOString()};
const ordinaryUrl="https://dgihusetvordingborg.dk/wp-content/uploads/Aabningstider-fra-1.-november-2025.pdf";
const holidayUrl="https://dgihusetvordingborg.dk/wp-content/uploads/Juleferie-aabningstider-2026-1.pdf";
const fixture=(name,encoding)=>readFileSync(new URL("./fixtures/vordingborg-"+name,import.meta.url),encoding);
const html=fixture("ordinary-2026-12-31.html","utf8");
const extra={html:fixture("holiday-2026-12-31.html","utf8"),ordinary:fixture("ordinary-2026-12-31.pdf"),holiday:fixture("holiday-2026-12-31.pdf")};
const pages=new Map([[route.url,html],[route.extraUrl,extra.html],[ordinaryUrl,extra.ordinary],[holidayUrl,extra.holiday]]);
const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:snapshot,now,report:()=>{},
  download:async address=>{if(p.has(address))return p.get(address);throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(!p.has(address))throw Error("unrelated");
    return Object.defineProperty(new Response(p.get(address),{headers:{"content-type":address.endsWith(".pdf")?"application/pdf":"text/html"}}),"url",{value:address});
  },
});
test("Vordingborg distinguishes Vandhuset's pool programme, reception ticket sales and holiday dates",async()=>{
  assert.equal(route.matches(current,current.sections[0]),true);
  const result=await run(snapshot,pages,time),f=result.facilities[0],s=f.sections[0],[pool,entry]=s.hours;
  assert.equal(s.sources.hours.checkedAt,time.toISOString());
  assert.deepEqual(s.sources.hoursSupplement,{url:holidayUrl,checkedAt:time.toISOString()});
  assert.equal(pool.source.url,ordinaryUrl);
  assert.equal(route.matches(f,s),true);
  assert.deepEqual(hoursFor(s,pool,"2026-12-31","dk"),[{start:360,end:720}]);
  assert.deepEqual(hoursFor(s,entry,"2026-12-31","dk"),[{start:480,end:660}]);
  assert.deepEqual(publicHoursFor(s,pool,"2026-12-31"),[{start:480,end:660}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,entry,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-04","dk"),[{start:360,end:780},{start:960,end:1200}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-05","dk"),[{start:360,end:480}]);
  assert.deepEqual(publicHoursFor(s,pool,"2027-01-05"),[]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-07","dk"),[{start:360,end:660},{start:960,end:1260}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-09","dk"),[{start:420,end:900}]);
  assert.equal(hoursFor(s,pool,"2027-02-01","dk"),null);
  assert.deepEqual(s.pools,current.sections[0].pools);
  const next=new Date("2027-01-01T10:00:00Z");
  const failed=await run(result,new Map([[route.url,html],[route.extraUrl,extra.html],[ordinaryUrl,extra.ordinary],[holidayUrl,Buffer.alloc(10)]]),next);
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  const refreshed=await run(result,pages,next);
  assert.equal(refreshed.facilities[0].sections[0].sources.hours.checkedAt,next.toISOString());
});
test("Vordingborg rejects other venues, hidden links and any changed edition",()=>{
  assert.throws(()=>parseVordingborgHours(html,source,"another-venue",extra));
  assert.throws(()=>parseVordingborgHours(html.replace("Aabningstider-fra-1.-november-2025.pdf","wrong.pdf"),source,current.id,extra));
  assert.throws(()=>parseVordingborgHours(html,source,current.id,{...extra,holiday:Buffer.alloc(1)}));
  assert.throws(()=>parseVordingborgHours(html,source,current.id,{...extra,ordinary:Buffer.alloc(1)}));
  assert.equal(vordingborgRoute(current,new Date("2027-02-01T00:00:00Z")),undefined);
});
