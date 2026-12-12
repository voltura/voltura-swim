import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { eastAllerodPools } from "../scripts/east-allerod-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

registerHooks({ resolve: (s, c, next) => next(c.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(s) ? s + ".ts" : s, c) });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
seed.facilities = seed.facilities.filter(f => eastAllerodPools.some(v => v.id === f.id));
delete seed.cardThumbnails;
const [east, blov, eng] = eastAllerodPools;
const school = "https://alleroed.dk/borger/familier-boern-og-unge/dagtilbud-skole-og-uddannelse/skole-og-sfo/skoleferie-og-fravaer";
const now = new Date("2026-12-10T23:40:00Z");
const get = (snapshot, venue) => snapshot.facilities.find(f => f.id === venue.id);
const section = (snapshot, venue) => get(snapshot, venue).sections[0];
const eastern = `<head><title>Åbningstider - East Kilbride Badet</title>
<meta property="og:title" content="Åbningstider - East Kilbride Badet"></head><main><h1>Åbningstider</h1>
<p>Billetsalg og indgang lukker en time før lukketid, og vi kalder dig op fra bassinerne 30 minutter før lukketid. Mandag kalder vi dig dog først op 7.45.</p>
<div>
  <div class="spot row"><div><strong>Almindelige åbningstider - gælder ikke i ferier</strong></div><div>Ferieregler nedenfor.</div>
  <div>Mandag 06:30 - 08:00</div><div>Tirsdag 06:30 - 18:00</div><div>Onsdag 06:30 - 20:30</div><div>Torsdag 06:30 - 20:30</div>
  <div>Fredag 06:30 - 16:00</div><div>Lørdag 09:00 - 16:00</div><div>Søndag 08:00 - 16:00</div></div>
  <div class="spot row"><div><strong>Planlagte ændringer af åbningstid</strong></div>
  <div><p>Juleferie 2026: Lukket den 24., 25., 26.,31. december og 1. januar 2027</p>
  <p>Åben 21.-23. december + 27.-30. december + 2.-3. januar 06:30-15:30</p></div></div>
</div></main>`;
const ul = rows => "<ul>" + rows.map(row => "<li>" + row + "</li>").join("") + "</ul>";
const b = ["Onsdag kl. 19.00 - 22.00 i Blovstrød", "Søndag kl. 15.00 - 18.00 i Blovstrød"];
const e = ["Fredag kl. 18.00 - 21.00 i Engholm", "Lørdag kl. 15.00 - 18.00 i Engholm"];
const poolBlock = (name, street, rows) => `<h2 class="heading">${name} Svømmehal</h2><div>
  <p>${name} Svømmehal på ${street} i Allerød tilbyder offentlig svømning to gange om ugen.</p><h3>Åbningstider</h3>${ul(rows)}
  <p>Svømmehallen er lukket på helligdage, i skoleferier og ved foreningsarrangementer.</p></div>`;
const common = `<link rel="canonical" href="${blov.url}"><h1>Svømmehaller i Allerød Kommune</h1>
${poolBlock("Blovstrød", "Byagervej 12", b)}${poolBlock("Engholm", "Rådhusvej 5", e)}
<h2 class="heading">Offentlige åbningstider</h2><div><h3>Blovstrød svømmehal</h3>${ul(b)}<h3>Engholm svømmehal</h3>${ul(e)}</div>`;
const calendar = `<link rel="canonical" href="${school}"><article><h1>Skoleferie og fravær</h1><div class="section"><h3>Ferieplan 2026-27</h3>
<table><caption>Ferier og fridage i folkeskolerne 2026-27</caption><tr><th>Juleferie</th><td>21.12.2026</td><td>01.01.2027</td></tr></table>
<p>Alle dage inklusive</p></div><table><tr><th>Juleferie 2026</th><td>28/12 - 31/12</td></tr></table></article>`;
// Keep the separate homepage and water-gymnastics page available without introducing claims to the schedule fixture.
const fixtures = new Map([
  ["https://www.eastkilbride.dk/", "<title>East Kilbride Badet</title>"],
  ["https://www.eastkilbride.dk/aktiviteter/vandgymnastik/", "<title>Vandgymnastik - East Kilbride Badet</title>"],
  [east.url, eastern], [blov.url, common], [school, calendar],
]);
async function refresh(input = seed, { rewrite, reject, at = now } = {}) {
  const calls = [], warnings = [];
  const output = await refreshNordicCatalogue(input, { now: at, report: line => warnings.push(line), fetchImpl: async url => {
    calls.push(url);
    if (reject === url) return new Response("Not found", { status: 404 });
    assert.ok(fixtures.has(url), url);
    return new Response(rewrite?.(url, fixtures.get(url)) ?? fixtures.get(url), { headers: { "content-type": "text/html" } });
  } });
  return { output, calls, warnings };
}
const plan = ({ hours, ...s }, date, minute, duration = 1) => plannedSwimWindows({ ...s, hours }, hours[0], now, { date, minute, duration });

test("East Kilbride separates true admission from water-out and does not invent the Christmas Monday scope", async () => {
  const { output, calls, warnings } = await refresh();
  assert.equal(calls.length, fixtures.size);
  assert.deepEqual(new Set(calls), new Set(fixtures.keys()));
  assert.deepEqual(warnings, []);
  const s = section(output, east);
  const [swim, entry] = s.hours;
  assert.equal(swim.facilityOnly, true);
  assert.deepEqual(hoursFor(s, swim, "2026-12-14"), [{start:390,end:465}]);
  assert.deepEqual(hoursFor(s, entry, "2026-12-14"), [{start:390,end:420}]);
  assert.deepEqual(plan(s,"2026-12-14",415,50), [{start:390,end:465,swimFrom:415,lastEntry:420}]);
  assert.deepEqual(plan(s,"2026-12-14",415,51), []);
  assert.deepEqual(plan(s,"2026-12-14",420,1), []);
  for (const date of ["2026-12-21", "2026-12-28"]) for (const h of s.hours) assert.equal(hoursFor(s,h,date),null);
  for (const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) for (const h of s.hours) assert.deepEqual(hoursFor(s,h,date),[]);
  assert.deepEqual(plan(s,"2026-12-22",865,35), [{start:390,end:900,swimFrom:865,lastEntry:870}]);
  assert.deepEqual(plan(s,"2026-12-22",870,1), []);
  const search = (date, minute, duration, length = 0) => findFacilities(
    [get(output,east)], { ...initialFilters(), length, plan: {date, minute, duration, length} }, "name", undefined, now, true);
  assert.equal(search("2026-12-14",415,50).length,1);
  assert.equal(search("2026-12-14",415,30,25).length,0);
  assert.equal(search("2026-12-14",420,10).length,0);
});

test("Allerød reads its shared sources once and closes only the verified inclusive municipal school break", async () => {
  const { output } = await refresh();
  assert.equal(danishPools.length,new Set(danishPools.map(v=>v.id)).size);
  for (const [v, qualifyingDay, wrongVenueDay, from, to] of [
    [blov,"2026-12-16","2026-12-18",1140,1320], [eng,"2026-12-18","2026-12-16",1080,1260],
  ]) {
    const s = section(output,v), h = s.hours[0];
    assert.equal(h.facilityOnly,true);
    assert.deepEqual(hoursFor(s,h,qualifyingDay),[{start:from,end:to}]);
    assert.deepEqual(hoursFor(s,h,wrongVenueDay),[]);
    for (const date of ["2026-12-21","2026-12-23","2027-01-01"]) assert.deepEqual(hoursFor(s,h,date),[]);
    for (const date of ["2026-12-19","2026-12-20","2027-01-02","2027-01-03","2027-02-01"]) assert.equal(hoursFor(s,h,date),null);
    assert.equal(s.sources.hoursSupplement.url,school);
  }
  for(const v of eastAllerodPools) {
    for(const key of ["pools","schedules","photos","booking","visit","amenities","environment"]) assert.deepEqual(section(output,v)[key],section(seed,v)[key],key);
  }
});

test("malformed evidence retains exact last-good sections and never leaks beside a valid independent operator", async () => {
  const {output: prior} = await refresh();
  const next = new Date("2026-12-11T01:00:00Z");
  const change = (origin, old, newer) => (url, html) => url === origin ? html.replace(old,newer) : html;
  for (const [blocked, options] of [
    [[east], { rewrite: change(east.url,"Billetsalg og indgang","Billetsalg") }],
    [[east], { rewrite: change(east.url,"Juleferie 2026","Juleferie 2025") }],
    [[blov], { rewrite: change(blov.url,"Byagervej 12","Rådhusvej 5") }],
    [[blov,eng], { reject: school }],
    [[blov,eng], { rewrite: change(school,"01.01.2027","02.01.2027") }],
  ]) {
    const { output, warnings, calls } = await refresh(prior,{at:next,...options});
    assert.equal(calls.length, fixtures.size);
    assert.equal(warnings.length,blocked.length);
    for(const v of eastAllerodPools) {
      if(blocked.includes(v)) assert.deepEqual(get(output,v),get(prior,v));
      else assert.equal(section(output,v).sources.hours.checkedAt,next.toISOString());
    }
  }
});
