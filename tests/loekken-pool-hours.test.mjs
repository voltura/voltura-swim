import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { loekkenId, loekkenUrl, parseLoekkenPool } from "../scripts/loekken-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-10T22:40:00Z");
const source = {url: loekkenUrl, checkedAt: now.toISOString()};
const html = `<main><div class="body">
<h2>Åbningstider og priser:</h2><p>ÅBNINGSTIDER I SVØMMEHALLEN</p>
<p>Mandag: 16:00 - 18:00</p><p>Tirsdag: 10:00 - 12:00</p>
<p>Onsdag: 16:00 - 18:00</p><p>Torsdag: 10:00 - 12:00</p>
<p>Fredag: 13:00 - 15:00</p><p>Lørdag: 13:00 - 15:00</p><p>Søndag: 13:00 - 15:00</p>
<p>Sauna er varm på følgende tidspunkter:</p><p>Tændes på knap fra kl. 07.00 - 21.00</p>
<h3>Priser:</h3><p>Entré for alle: 60 kr.</p><p>Morgensvømning for medlemmer:</p>
<p>Mandag, onsdag og fredag kl. 06:30-08:00</p></div></main>`;
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
seed.facilities = seed.facilities.filter(f => f.id === loekkenId);

test("Løkken publishes only ordinary public hours, never the member or sauna timetable", () => {
  const x = parseLoekkenPool(html, source, loekkenId);
  const section = {...seed.facilities[0].sections[0], ...x};
  const [hours] = section.hours;
  assert.equal(section.hours.length, 1);
  assert.equal(hours.kind, "swim");
  assert.equal(hours.poolLength, undefined);
  for (const [i, start, end] of [[14, 960, 1080], [15, 600, 720], [16, 960, 1080], [17, 600, 720],
    [18, 780, 900], [19, 780, 900], [20, 780, 900]]) {
    const date = "2026-12-" + i;
    assert.deepEqual(hoursFor(section, hours, date), [{start, end}]);
    assert.deepEqual(plannedSwimWindows(section, hours, now, {date, minute:start, duration:30}), [
      {start, end, swimFrom:start, lastEntry:undefined},
    ]);
  }
  for (const date of ["2026-12-14", "2026-12-16", "2026-12-18"]) {
    assert.deepEqual(plannedSwimWindows(section, hours, now, {date, minute:420, duration:30, startWindow:0}), []);
  }
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-02-01"]) {
    assert.equal(hoursFor(section, hours, date), null);
  }
  assert.throws(() => parseLoekkenPool(html, {...source,checkedAt:"2027-01-31T23:00:00Z"}, loekkenId), /edition/u);
});

test("Løkken only rewires one venue and preserves last-good state when the source changes", async () => {
  assert.equal(danishPools.filter(row => row.id === loekkenId).length, 1);
  const result = await refreshNordicCatalogue(seed, {now, report: assert.fail,
    fetchImpl: async url => { assert.equal(url, loekkenUrl); return new Response(html); }});
  const section = result.facilities[0].sections[0];
  assert.equal(section.sources.hours.checkedAt, source.checkedAt);
  assert.deepEqual(section.photos, seed.facilities[0].sections[0].photos);
  assert.equal(section.pools[0].temperatureApproximate, 26.5);
  assert.equal(section.pools[1].temperatureApproximate, 33);
  for (const page of [html.replace("Tirsdag: 10:00", "Tirsdag: 09:00"),
    html.replace("Morgensvømning for medlemmer:", "Morgensvømning for alle:"),
    html.replace("<p>Sauna", "<p>Særlige tider</p><p>Sauna")]) {
    const reports = [];
    const failing = await refreshNordicCatalogue(result, {now: new Date("2026-12-10T22:50:00Z"),
      report: line => reports.push(line), fetchImpl: async () => new Response(page)});
    assert.equal(reports.length, 1);
    assert.deepEqual(failing, result);
  }
});

test("Løkken refresh promotes verified pool measurements over the old live directory row", async () => {
  const prior = structuredClone(seed);
  const old = prior.facilities[0].sections[0];
  old.sources.poolMeasurements = {url:"https://svomning.dk/haller/haller_info.php?id=127&tilf=111",
    checkedAt:"2026-12-07T15:38:04.198Z"};
  old.pools = [old.pools[0]];
  delete old.pools[0].temperatureApproximate;
  delete old.pools[0].temperatureSource;
  const refreshed = await refreshNordicCatalogue(prior, {now, reviewedSeed:seed, report:assert.fail,
    fetchImpl:async url => { assert.equal(url,loekkenUrl); return new Response(html); }});
  const section=refreshed.facilities[0].sections[0];
  assert.deepEqual(section.sources.poolMeasurements,source);
  assert.deepEqual(section.pools.map(pool=>[pool.name,pool.temperatureApproximate]), [["25 m bassin",26.5],["Varmtvandsbassin",33]]);
  assert.deepEqual(section.photos,old.photos);
});

test("Løkken publishes the complete dated Christmas programme, not members or sauna hours", async()=>{
  const holiday=await readFile(new URL("./fixtures/loekken-new-year-dec31.html",import.meta.url),"utf8");
  const at=new Date("2026-12-31T02:41:00Z"),dateSource={url:loekkenUrl,checkedAt:at.toISOString()};
  const x=parseLoekkenPool(holiday,dateSource,loekkenId);
  assert.equal(x.exceptions.length,11);
  const section={...seed.facilities[0].sections[0],...x};
  for(const date of ["2026-12-22","2026-12-26","2026-12-31","2027-01-01"])assert.deepEqual(hoursFor(section,x.hours[0],date,"dk"),[]);
  for(const date of ["2026-12-27","2026-12-28","2026-12-30","2027-01-02"])assert.deepEqual(hoursFor(section,x.hours[0],date,"dk"),[{start:780,end:900}]);
  assert.deepEqual(hoursFor(section,x.hours[0],"2027-01-04","dk"),[{start:960,end:1080}]);
  assert.throws(()=>parseLoekkenPool(holiday.replace("d. 22. december","d. 23. december"),dateSource,loekkenId));
  assert.throws(()=>parseLoekkenPool(html,dateSource,loekkenId));
  const result=await refreshNordicCatalogue(seed,{now:at,report:assert.fail,fetchImpl:async()=>new Response(holiday)});
  const prior=result.facilities[0].sections[0];
  const warnings=[];
  const jan=await refreshNordicCatalogue(result,{now:new Date("2027-01-02T10:00:00Z"),report:message=>warnings.push(message),fetchImpl:async()=>new Response(html)});
  // The shortened fixture contains the timetable, not the independently
  // reviewed full venue article. A rejected filter refresh keeps those facts.
  for(const warning of warnings)assert.match(warning,/Løkken Idrætscenter · filters · https:\/\/lic.dk\/svoemmehal · Missing or ambiguous venue article identity/u);
  const updated=jan.facilities[0].sections[0];
  assert.deepEqual(updated.exceptions,prior.exceptions);
  assert.deepEqual(updated.pools,prior.pools);
  assert.deepEqual(updated.amenities,prior.amenities);
});
