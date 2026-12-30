import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fauskebadetPool, parseFauskebadetHours } from "../scripts/norwegian-fauskebadet-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===fauskebadetPool.id);
const time=new Date("2026-12-30T23:55:00Z");
const url=fauskebadetPool.url(fauskebadetPool.id);
const html=readFileSync(new URL("./fixtures/fauske-hours-2026-12-30.html",import.meta.url),"utf8");
const fixture={...seed,facilities:[current],cardThumbnails:undefined};
const run=(input,body,now)=>refreshNordicCatalogue(input,{reviewedSeed:fixture,now,report:()=>{},download:async()=>{throw Error("fixture only");},
  fetchImpl:async address=>{
    if(address!==url)throw Error("unrelated");
    return Object.defineProperty(new Response(body,{headers:{"content-type":"text/html"}}),"url",{value:address});
  }});

test("Fauskebadet ordinary programme keeps adult sessions distinct and holiday dates unknown",async()=>{
  const result=await run(fixture,html,time);
  const section=result.facilities[0].sections[0],group=section.hours[0];
  assert.equal(section.sources.hours.url,url);
  assert.equal(group.validFrom,"2027-01-04");
  assert.equal(group.facilityOnly,true);
  assert.equal(hoursFor(section,group,"2027-01-01","no"),null);
  assert.deepEqual(hoursFor(section,group,"2027-01-05","no"),[
    {start:1020,end:1200,note:"Familiebad"},
    {start:1200,end:1260,note:"Voksensvømming (16+)",restricted:true},
  ]);
  assert.deepEqual(hoursFor(section,group,"2027-01-07","no"),[{start:420,end:510,note:"Familiebad"}]);
  assert.deepEqual(hoursFor(section,group,"2027-01-09","no"),[{start:720,end:1020,note:"Familiebad"}]);
  assert.ok(fauskebadetPool.matches(result.facilities[0],section));
  const failed=await run(result,html.replace("Tirsdag og fredag 20-21","Tirsdag og fredag 20-22"),new Date("2027-01-04T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,section.sources.hours);
  assert.deepEqual(failed.facilities[0].sections[0].hours,section.hours);
});

test("Fauskebadet source rejects conflicting or hidden programme and accepts independent tariff changes",()=>{
  const source={url,checkedAt:time.toISOString()};
  const parse=body=>parseFauskebadetHours(body,source,fauskebadetPool.id);
  assert.throws(()=>parse(html.replace("Familiebad:</h2>","Familiebad:</h2><p>Stengt i januar</p>")));
  assert.throws(()=>parse(html.replace("Tirsdag 17-21","<span hidden>Tirsdag 17-21</span>")));
  assert.deepEqual(parse(html.replace("Pris 2026","Pris 2027")),parse(html));
  assert.throws(()=>parseFauskebadetHours(html,{url,checkedAt:"2027-02-01T00:00:00Z"},fauskebadetPool.id));
});

test("the collection plan reports hours separately; timetable failure still permits visitor facts",async()=>{
  const planned=[];
  await refreshNordicCatalogue(fixture,{now:time,reviewedSeed:fixture,plan:(...row)=>planned.push(row),fetchImpl:async()=>assert.fail("planning cannot fetch")});
  assert.ok(planned.some(row=>row[0]===fauskebadetPool.id&&row[1]==="hours"&&row[2]==="fauskebadet"&&row[3]===url));
  assert.ok(planned.some(row=>row[0]===fauskebadetPool.id&&row[1]==="facts"&&row[2]==="fauskebadet"));
  const body=readFileSync(new URL("./fixtures/fauskebadet-visitor-facts.html",import.meta.url),"utf8");
  const result=await run(fixture,body,time);
  assert.deepEqual(result.facilities[0].sections[0].hours,current.sections[0].hours);
  assert.equal(result.facilities[0].sections[0].amenities.cafe.available,true);
});
