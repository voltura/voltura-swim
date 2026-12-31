import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { hoursFor,availability,generallyBookable,plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { parseTheWellHoliday,theWellHolidayRoute } from "../scripts/norwegian-the-well-holidays.mjs";
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
const fixture=name=>read(new URL("./fixtures/the-well-2026-12-31/"+name,import.meta.url),"utf8");
const id="no-the-well",f=JSON.parse(fixture("facility.json")),now=new Date("2026-12-31T03:21:00Z");
const url=f.sections[0].website,source={url,checkedAt:now.toISOString()},route=theWellHolidayRoute(f,now);
const christmas=fixture("christmas.html"),nye=fixture("new-year.html"),ordinary=fixture("ordinary.html");
const parsed=()=>({...parseTheWellHoliday(ordinary,source,id,christmas,nye),holidays:[]});
test("The Well exposes the two publicly offered New Year passes and never treats midnight as a fresh walk-in",()=>{
  const s=parsed(),[regular,short,long]=s.hours;
  assert.equal(hoursFor(s,regular,"2026-12-31","no"),null);
  for(const [h,end] of [[short,1080],[long,1440]]){
    const window=hoursFor(s,h,"2026-12-31","no")[0];
    assert.equal(window.start,600);assert.equal(window.end,end);assert.equal(generallyBookable(window),true);
  }
  assert.match(long.notes.join(" "),/00.30/u);
  assert.equal(hoursFor(s,long,"2027-01-01","no"),null);
  assert.deepEqual(hoursFor(s,regular,"2027-01-01","no"),[{start:600,end:1320}]);
  assert.throws(()=>parseTheWellHoliday(ordinary,source,id,christmas,nye.replaceAll("00.30","01.30")));
  assert.throws(()=>parseTheWellHoliday(ordinary,source,id,christmas.replaceAll("1.nyttårsdag","2.nyttårsdag"),nye));
  const later=new Date("2027-01-04T10:00:00Z"),base=norwayAuditPools.find(p=>p.id===id);
  assert.equal(theWellHolidayRoute(f,later),undefined);
  assert.deepEqual(base.parse(ordinary,{url,checkedAt:later.toISOString()},id).hours[0].week[0],[{start:600,end:1320}]);
});
test("The Well actual refresh preserves independent pricing, details and honest public booking status",async()=>{
  const seed=JSON.parse(read(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  seed.facilities=[structuredClone(f)];delete seed.cardThumbnails;
  const prior=seed.facilities[0].sections[0];
  const pages=new Map([[url,ordinary],[route.extraUrl,christmas],["https://thewell.no/aktiviteter/nyttaarsaften/",nye]]);
  const run=(input,at,overrides=pages)=>refreshNordicCatalogue(input,{reviewedSeed:seed,now:at,report(){},
    fetchImpl:async address=>new Response(overrides.get(address)??"missing",{status:overrides.has(address)?200:404,headers:{"content-type":"text/html"}})});
  assert.equal(route.matches(f,prior),true);
  const out=await run(seed,now),venue=out.facilities[0],s=venue.sections[0];
  assert.equal(s.sources.hours.checkedAt,source.checkedAt);
  assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.visit,prior.visit);
  // This venue normally allows drop-in; a one-day offer must not
  // switch its entire section to reservation-only. Its bookable pass
  // programmes remain visible as restricted, not promised walk-ups.
  assert.notEqual(availability(venue,now,true,undefined,{date:"2026-12-31",minute:690}).kind,"open");
  for(const group of s.hours.slice(1))assert.deepEqual(plannedSwimWindows(s,group,now,{date:"2026-12-31",minute:690,duration:20}),[]);
  assert.notEqual(availability(venue,now,true,undefined,{date:"2027-01-01",minute:15}).kind,"open");
  const later=new Date("2026-12-31T03:28:00Z"),bad=await run(out,later,new Map(pages).set(route.extraUrl,"changed"));
  assert.deepEqual(bad.facilities[0].sections[0].hours,s.hours);
  const again=await run(out,later);
  assert.equal(again.facilities[0].sections[0].sources.hours.checkedAt,later.toISOString());
});
