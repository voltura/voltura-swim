import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/is/catalog.v1.json" with { type: "json" };
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const beach = catalogue.facilities.find(f => f.id === "is-nautholsvik");
const adapter = icelandPools.find(pool => pool.id === beach.id);
const source = {url: adapter.url, checkedAt: "2026-12-12T10:30:00Z"};
const local = `<title>Ylströndin - Forsíða | Reykjavik</title><link rel="canonical" href="${adapter.url}">
<article><h1>Ylströndin</h1><p class="statistic-card__updated">10. des. kl. 10:45</p>
<div class="island-alt__content"><h2>Afgreiðslutímar</h2><div class="TextBlock">
<h4>Vetraropnun 19. ágúst – 14. maí</h4><ul>
<li>Mánudagur - Lokað</li><li>Þriðjudagur kl. 11:00–19:00</li><li>Miðvikudagur kl. 11:00–19:00</li>
<li>Fimmtudagur kl. 11:00–19:00</li><li>Föstudagur kl. 11:00–19:00</li>
<li>Laugardagur kl. 11:00–16:00</li><li>Sunnudagur - Lokað</li></ul></div></div></article>`;
const weekdays = ["Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays","Sundays"];
const english = `<title>Geothermal beach - Opening hours | Reykjavik</title><link rel="canonical" href="${adapter.extraUrl}">
<article><h1>Geothermal Beach</h1>
<h2>Regular hours</h2><div class="TableWrapper"><table><tbody><tr><th>&nbsp;</th>
<td><strong>Summer</strong><br>May 15 - Aug. 18</td><td><strong>Winter</strong><br>Aug. 19-May 14</td></tr>
${weekdays.map((day,i) => `<tr><th>${day}</th><td>10 a.m.–7 p.m.</td><td>${i===0||i===6 ? "Closed" : i===5 ? "11 a.m.–4 p.m." : "11 a.m.–7 p.m."}</td></tr>`).join("")}
</tbody></table></div>
<h2>Opening hours on public holidays</h2><div class="TableWrapper"><table><tbody>
<tr><td>April 2 - Holy Thursday</td><td>11 a.m.–3 p.m.</td></tr>
<tr><td>December 23 - Mass of St. Thorlac</td><td>Regular hours. Closed if Mon./Sun.</td></tr>
<tr><td>December 24 - Christmas Eve</td><td>Closed</td></tr>
<tr><td>December 25 - Christmas Day</td><td>Closed</td></tr>
<tr><td>December 26 - Boxing Day</td><td>11 a.m.–3 p.m.</td></tr>
<tr><td>December 31 - New Year's Eve</td><td>11 a.m.–1 p.m.</td></tr>
<tr><td>January 1 - New Year's Day 2027</td><td>11 a.m.–3 p.m.</td></tr>
</tbody></table></div></article>`;
const parse = (first = local, second = english) => adapter.parse(first, source, beach.id, second);

test("Nauthólsvík winter facility hours exclude the sea and honour the dated holiday programme", () => {
  const section = { ...beach.sections[0], ...parse() };
  const [group] = section.hours;
  const day = date => hoursFor(section, group, date);
  assert.equal(group.facilityOnly, true);
  assert.match(group.notes[0], /sjósund/u);
  assert.equal(section.specialHours.url, adapter.extraUrl);
  assert.deepEqual(day("2026-12-12"), [{start:660,end:960}]);
  for (const date of ["2026-12-13","2026-12-14","2026-12-24","2026-12-25"]) assert.deepEqual(day(date), []);
  for (const date of ["2026-12-15","2026-12-23"]) assert.deepEqual(day(date), [{start:660,end:1140}]);
  for (const date of ["2026-12-26","2027-01-01"]) assert.deepEqual(day(date), [{start:660,end:900}]);
  assert.deepEqual(day("2026-12-31"), [{start:660,end:780}]);
  assert.equal(day("2027-02-02"), null);
  assert.throws(() => adapter.parse(local,{...source,checkedAt:"2027-02-01T00:00:00Z"},beach.id,english));
});

test("Nauthólsvík needs both sources, correct season and headings, and the 2027 holiday anchor", () => {
  for (const page of [local.replace("Laugardagur", "Mánudagur"), local.replace("<ul>", "<ul hidden>"),
    local.replace("11:00–16:00","11:00–18:00"), local.replace("</article>", "<p>Lokað vegna viðhalds</p></article>"),
    local.replace("19. ágúst", "21. ágúst"), local.replace(adapter.url, "https://reykjavik.is/")]) assert.throws(() => parse(page));
  for (const page of ["", english.replace("Winter","Summer"), english.replace("2027","2026"),
    english.replace("11 a.m.–4 p.m.","11 a.m.–3 p.m."), english.replace("Christmas Day","Second Christmas Day"),
    english.replace("<table>","<table style='display:none'>"), english.replace("</article>", "<p>Closed today</p></article>")]) {
    assert.throws(() => parse(local,page));
  }
  assert.equal(adapter.destination({...beach,municipalityCode:"1234"},beach.sections[0]), false);
  assert.equal(adapter.destination(beach,{...beach.sections[0],website:adapter.extraUrl}), false);
  assert.equal(adapter.owns({hours:[{label:"Sea swimming"}]}), false);
});

test("Nauthólsvík importer retains the last good record when either city page changes", async () => {
  const snapshot = {...catalogue, cardThumbnails:undefined, facilities:[beach]};
  const run = (data, first, second, at) => refreshNordicCatalogue(data, {
    now: new Date(at), report() {}, fetchImpl: async url => new Response(url === adapter.url ? first : second,
      { headers: { "content-type": "text/html" } }),
  });
  const first = await run(snapshot,local,english,source.checkedAt);
  const section = first.facilities[0].sections[0];
  assert.equal(section.hours.length, 1);
  assert.equal(section.sources.specialHours.url, adapter.extraUrl);
  assert.deepEqual(section.visit,beach.sections[0].visit);
  const next = "2026-12-12T11:00:00Z";
  for (const [a,b] of [[local,english.replace("2027","2028")],[local.replace("14. maí","15. maí"),english]]) {
    assert.deepEqual((await run(first,a,b,next)).facilities,first.facilities);
  }
  const second = await run(first,local,english,next);
  assert.equal(second.facilities[0].sections[0].sources.hours.checkedAt,new Date(next).toISOString());
  assert.deepEqual(second.facilities[0].sections[0].exceptions, section.exceptions);
});
