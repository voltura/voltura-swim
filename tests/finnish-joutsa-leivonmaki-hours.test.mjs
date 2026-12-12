import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { leivonmakiPool as pool } from "../scripts/finnish-joutsa-leivonmaki-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const at = new Date("2026-12-11T04:14:00Z");
const source={url:pool.url,checkedAt:at.toISOString()};
const [venue,calendar]=await Promise.all(["venue","municipal-programme"].map(name=>
  readFile(new URL(`./fixtures/leivonmaki/${name}.html`,import.meta.url),"utf8")));
const parse=(primary=venue,extra=calendar,proof=source)=>pool.parse(primary,proof,pool.id,extra);
const beside=(body,heading,notice)=>{
  const at=body.indexOf(heading);
  const position=body.lastIndexOf("<h2",at);
  assert(position>=0);return body.slice(0,position)+notice+body.slice(position);
};
const holidayReopen="<article><h3>24.12.2026</h3><p>Hallissa voi uida klo 12–16.</p></article>";
const dateOnly="<h3>24.12.2026</h3><p>12–16</p>";
const outside="<aside><h3>Leivonmäen uimahalli</h3><p>24.12.2026</p><p>avoinna 12–16.</p></aside>";

test("Leivonmäki published public swim is separate from known admission and holiday programming",()=>{
  const section=parse(),[swim,entry]=section.hours;
  assert.equal(swim.facilityOnly,true);
  assert.equal(swim.poolLength,undefined);
  assert.deepEqual(hoursFor(section,swim,"2026-12-07"),[{start:960,end:1140}]);
  assert.equal(hoursFor(section,swim,"2026-12-03"),null);
  assert.deepEqual(hoursFor(section,swim,"2026-12-14"),[{start:960,end:1140}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-04"),[{start:960,end:1140}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-05"),[{start:960,end:1200}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-07"),[{start:900,end:1140}]);
  assert.equal(hoursFor(section,entry,"2027-01-05"),null);
  assert.deepEqual(plannedSwimWindows(section,swim,at,{date:"2027-01-05",minute:1020,duration:30}),[]);
  for(const date of ["2026-12-18","2026-12-24","2026-12-26","2027-01-01","2027-01-03","2027-01-06"]) {
    assert.deepEqual(hoursFor(section,swim,date),[]);
    assert.deepEqual(hoursFor(section,entry,date),[]);
  }
  assert.equal(hoursFor(section,swim,"2027-02-01"),null);
});

test("Leivonmäki rejects visibly competing region notices and superseding date or reopening changes",()=>{
  assert.throws(()=>parse(venue.replace("ma 7.12.2026","ma 14.12.2026")),/reopened proof/u);
  assert.throws(()=>parse(venue,calendar.replace("3.1.2027 sekä 6.1.2027","3.1.2027")),/holiday/u);
  assert.throws(()=>parse(beside(venue,"UIMARANNAT",dateOnly)),/competing/u);
  assert.throws(()=>parse(venue,beside(calendar,"Lisätiedot",holidayReopen)),/competing/u);
  for(const [a,b] of [[venue.replace("</main>",outside+"</main>"),calendar],[venue,calendar.replace("</main>",outside+"</main>")]]) {
    assert.throws(()=>parse(a,b),/competing/u);
  }
  assert.deepEqual(parse(venue.replace("</main>","<aside hidden>"+outside+"</aside></main>")),parse());
  assert.throws(()=>parse(venue,""),/identity/u);
  assert.throws(()=>parse(venue,calendar,{...source,checkedAt:"2027-01-31T22:00:00Z"}),/edition/u);
});

test("Finnish collector preserves exact Leivonmäki last-good data on changed secondary evidence",async()=>{
  const pos=finnishPools.length, needs=!finnishPools.some(v=>v.id===pool.id);
  if(needs)finnishPools.push(pool);
  try {
    const input=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
    input.facilities=input.facilities.filter(f=>f.id===pool.id);
    delete input.cardThumbnails;
    const run=(snapshot,now,extra)=>refreshNordicCatalogue(snapshot,{now,report(){},
      // Filter pages use download, not fetchImpl: serve the venue fixture.
      download:async url=>{ if(url!==pool.url) throw new Error("Changed or missing filter page"); return venue; },
      fetchImpl:async url=>{
      assert.ok([pool.url,pool.extraUrl].includes(url),url);
      return new Response(url===pool.url?venue:extra,{headers:{"content-type":"text/html"}});
    }});
    const first=await run(input,at,calendar);
    const after=first.facilities[0].sections[0], prior=input.facilities[0].sections[0];
    assert.equal(after.sources.hours.checkedAt,at.toISOString());
    assert.deepEqual(after.sources.hoursSupplement,{url:pool.extraUrl,checkedAt:at.toISOString()});
    for(const key of ["pools","booking","photos","admission","visit"]) assert.deepEqual(after[key],prior[key]);
    // The fixture has no h1, so the filter collector fail-closes and
    // prior amenities are retained (no live fetch in this test).
    assert.deepEqual(after.amenities,prior.amenities);
    const changed=await run(first,new Date("2026-12-11T04:20:00Z"),beside(calendar,"Lisätiedot",holidayReopen));
    assert.deepEqual(changed.facilities[0].sections[0],after);
  } finally { if(needs)finnishPools.splice(pos,1); }
});
