import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { brammingRoute,parseBrammingHours } from "../scripts/danish-bramming-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-bramming-svoemmehal");
const time=new Date("2026-12-31T01:32:00Z");
const url="https://svdk.dk/aabningstider-bramming/",tickets="https://svdk.dk/priser-bramming/";
const source={url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/bramming-hours-2026-12-31.html",import.meta.url),"utf8");
const price=readFileSync(new URL("./fixtures/bramming-priser-2026-12-31.html",import.meta.url),"utf8");
const pages=new Map([[url,html],[tickets,price]]);
const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:snapshot,now,report:()=>{},
  download:async address=>{if(p.has(address))return p.get(address);throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(!p.has(address))throw Error("unrelated");
    return Object.defineProperty(new Response(p.get(address),{headers:{"content-type":"text/html"}}),"url",{value:address});
  },
});
test("Bramming uses actual water-out and independent admission limits, including ordinary weekends",async()=>{
  assert.equal(brammingRoute(current,time).matches(current,current.sections[0]),true);
  const result=await run(snapshot,pages,time),f=result.facilities[0],s=f.sections[0],[pool,entry]=s.hours;
  assert.equal(s.sources.hours.checkedAt,time.toISOString());
  assert.deepEqual(s.sources.hoursSupplement,{url:tickets,checkedAt:time.toISOString()});
  assert.equal(brammingRoute(f,time).matches(f,s),true);
  assert.deepEqual(hoursFor(s,pool,"2027-01-02","dk"),[{start:600,end:880}]);
  assert.deepEqual(hoursFor(s,entry,"2027-01-02","dk"),[{start:600,end:860}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-05","dk"),[{start:360,end:460},{start:900,end:1240}]);
  assert.deepEqual(hoursFor(s,entry,"2027-01-05","dk"),[{start:360,end:450},{start:900,end:1220}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-07","dk"),[{start:360,end:460},{start:900,end:1240}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-06","dk"),[{start:360,end:460},{start:900,end:1060}]);
  assert.deepEqual(hoursFor(s,pool,"2026-12-29","dk"),[{start:360,end:460},{start:720,end:1120}]);
  assert.deepEqual(hoursFor(s,entry,"2026-12-29","dk"),[{start:360,end:450},{start:720,end:1100}]);
  for(const date of ["2026-12-24","2026-12-31","2027-01-01"]){
    assert.deepEqual(hoursFor(s,pool,date,"dk"),[]);
    assert.deepEqual(hoursFor(s,entry,date,"dk"),[]);
  }
  assert.equal(hoursFor(s,pool,"2027-02-01","dk"),null);
  assert.equal(publicHoursFor(s,pool,"2027-01-05","dk")[0].end,450);
  assert.deepEqual(s.pools,current.sections[0].pools);
  const failed=await run(result,new Map([[url,html],[tickets,price.replace("40 minutter før lukketid","50 minutter før lukketid")]]),new Date("2027-01-01T10:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hoursSupplement,s.sources.hoursSupplement);
  const changed=structuredClone(f);changed.sections[0].exceptions.push({from:"2027-01-05",to:"2027-01-05",kind:"swim",intervals:[]});
  assert.equal(brammingRoute(changed,time).matches(changed,changed.sections[0]),false);
});
test("Bramming rejects wrong venue, outdated schedules and changed cutoff pages",()=>{
  assert.throws(()=>parseBrammingHours(html,source,"dk-svommestadion-danmark",price));
  assert.throws(()=>parseBrammingHours(html.replace("20 minutter før lukketid","30 minutter før lukketid"),source,current.id,price));
  assert.throws(()=>parseBrammingHours(html,source,current.id,price.replace("07.30","07.40")));
  assert.throws(()=>parseBrammingHours(html,source,current.id,""));
  assert.equal(brammingRoute(current,new Date("2027-02-01T00:00:00Z")),undefined);
});
