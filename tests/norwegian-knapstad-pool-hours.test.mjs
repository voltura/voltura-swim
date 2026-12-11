import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { knapstadPool as knapstad } from "../scripts/norwegian-knapstad-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const at = new Date("2026-12-11T03:04:59.000Z");
const url = knapstad.url(knapstad.id), source = {url, checkedAt:at.toISOString()};
const [venue,calendar] = await Promise.all(["venue","calendar"].map(name=>
  readFile(new URL(`./fixtures/knapstad/${name}.html`,import.meta.url),"utf8")));
const read = (a=venue,b=calendar,proof=source)=>knapstad.parse(a,proof,knapstad.id,b);

test("Knapstad publishes only the regular Saturday visit window and leaves edge Saturdays unknown",()=>{
  const section=read(), [swim]=section.hours;
  assert.equal(section.hours.length,1);
  assert.equal(swim.facilityOnly,true);
  assert.equal(swim.poolLength,undefined);
  assert.match(swim.notes.join(" "),/under 10 år.*Utleie/u);
  for(const date of ["2026-12-12","2027-01-09","2027-01-16"]) assert.deepEqual(hoursFor(section,swim,date),[{start:600,end:780}]);
  for(const date of ["2026-12-19","2027-01-02","2027-01-23"]) {
    assert.equal(hoursFor(section,swim,date),null);
    assert.deepEqual(plannedSwimWindows(section,swim,at,{date,minute:650,duration:20}),[]);
  }
  assert.deepEqual(hoursFor(section,swim,"2026-12-26"),[]);
  assert.deepEqual(hoursFor(section,swim,"2026-12-14"),[]);
});

test("Knapstad fails closed on moved opening hours, holiday drift and competing venue notices",()=>{
  for(const a of [
    venue.replace("10.00-13.00","09.00-12.00"),
    venue.replace("alle skolens ferier","noen av skolens ferier"),
    venue.replace("</main>","<aside><h3>Lørdag 19. desember</h3><p>Svømmehallen er åpen 12 til 14.</p></aside></main>"),
    venue.replace("</main>","<aside><h3>Lørdag 12. desember</h3><p>Folkebadet er stengt.</p></aside></main>"),
    venue.replace("</main>","<p>Midlertidig stengt resten av uken.</p></main>"),
  ]) {assert.notEqual(a,venue);assert.throws(()=>read(a),/changed/u);}
  assert.throws(()=>read(venue,calendar.replace("Mandag 4. januar: Første skoledag","Tirsdag 5. januar: Første skoledag")),/school calendar/u);
  assert.throws(()=>read(venue,""),/identity/u);
  assert.throws(()=>read(venue,calendar,{...source,checkedAt:"2027-01-17T23:00:00Z"}),/edition/u);
});

test("both official Knapstad sources are required; hours failure does not erase the last-good programme or visitor facts",async()=>{
  assert.equal(norwegianPools.filter(x=>x.id===knapstad.id).length,1);
  const old=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  old.facilities=old.facilities.filter(f=>f.id===knapstad.id);delete old.cardThumbnails;
  const section=x=>x.facilities[0].sections[0];
  const run=(snapshot,now,body,status=200)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async requested=>{
    assert.ok([url,knapstad.extraUrl].includes(requested),requested);
    return new Response(requested===url?venue:body,{status:requested===url?200:status,headers:{"content-type":"text/html"}});
  }});
  const first=await run(old,at,calendar);
  assert.equal(section(first).hours[0].source.checkedAt,at.toISOString());
  for(const k of ["amenities","visit","pools","booking","photos","admission"])assert.deepEqual(section(first)[k],section(old)[k]);
  const later=new Date("2026-12-11T03:15:00Z");
  const changed=await run(first,later,calendar.replace("Mandag 4. januar","Tirsdag 5. januar"));
  const absent=await run(first,later,"not found",404);
  assert.deepEqual(section(changed),section(first));
  assert.deepEqual(section(absent),section(first));
});
