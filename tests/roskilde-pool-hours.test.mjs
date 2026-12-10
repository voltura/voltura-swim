import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hoursFor } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { parseRoskildePublicHours, roskildeId, roskildeUrl } from "../scripts/roskilde-pool-hours.mjs";

const holiday = [
 "Mandag den 21.december 8.00 – 18.00", "Tirsdag 22. december 8.00 – 18.00",
 "Onsdag den 23. december 8.00 - 16.00", "Torsdag den 24. december Lukket",
 "Fredag den 25. december Lukket", "Lørdag den 26. december Lukket",
 "Søndag den 27. december 8.00 – 16.00", "Mandag den 28. december 8.00 – 18.00",
 "Tirsdag den 29. december 8.00 – 18.00", "Onsdag den 30. december 8.00 – 18.00",
 "Torsdag den 31. december Lukket", "Fredag den 1. januar 2027 Lukket",
 "Lørdag den 2. januar 8.00-18.00", "Søndag den 3. januar 8.00-18.00",
];
const html = '<main><h1>Åbningstider</h1><h2>Åbningstider for alle gæster - ikke ferier</h2><table>' +
 '<tr><th>Ugedag</th><th>Tid</th></tr><tr><td>Mandag - torsdag</td><td>6-21</td></tr>' +
 '<tr><td>Fredag</td><td>6-18.30</td></tr><tr><td>Lørdag - søndag</td><td>8-18</td></tr></table>' +
 '<h2>Op af vandet en halv time før lukketid</h2><p>Bassinerne lukker en halv time før lukketid, så alle kan nå at bade og klæde om, inden vi lukker.</p>' +
 '<button aria-controls="holiday"><h2>Åbningstider i ferie- og helligdage</h2></button>' +
 '<div class="c-accordion-panel" role="region" id="holiday" style="display:none">' +
 '<p>Juleferie 2026 (19. december til og med den 3. januar 2027)</p><ul>' +
 holiday.map(text => '<li>' + text + '</li>').join("") + '</ul></div></main>';
const now = new Date("2026-12-10T12:00:00Z");
const source = {url: roskildeUrl, checkedAt: now.toISOString()};
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
seed.facilities = seed.facilities.filter(facility => facility.id === roskildeId);

test("Roskilde re-verifies public water hours without making basin/admission guarantees", async () => {
 const result = await refreshNordicCatalogue(seed, {now, fetchImpl: async url => {
   assert.equal(url, roskildeUrl);
   return new Response(html);
 }, report: () => {}});
 assert.equal(isCatalogue(result), true);
 const section = result.facilities[0].sections[0];
 assert.equal(section.hours[0].facilityOnly, true);
 assert.equal(section.hours[0].source.checkedAt, now.toISOString());
 assert.deepEqual(section.hours[0].week[0], [{start: 360, end: 1230}]);
 assert.equal(section.hours.some(group => group.kind === "entry"), false);
 assert.equal(section.pools.length, 2);
 assert.equal(hoursFor(section, section.hours[0], "2026-12-19"), null);
 assert.equal(hoursFor(section, section.hours[0], "2026-12-20"), null);
 assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-23"), [{start: 480, end: 930}]);
 assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
});

test("Roskilde fails closed on wrong dates, hidden substitutes, and a mismatched holiday panel", () => {
 for (const changed of [html.replace("6-21", "6-22"), html.replace("Fredag den 25. december Lukket", "Fredag den 25. december 8.00 - 18.00"),
  html.replace("<table>", "<table hidden>"), html.replace('id="holiday"', 'id="unrelated"')]) {
  assert.throws(() => parseRoskildePublicHours(changed, source, roskildeId), /re-review/u);
 }
 assert.throws(() => parseRoskildePublicHours(html, {...source, checkedAt: "2027-01-03T23:00:00Z"}, roskildeId), /expired/u);
});

test("Roskilde source failure preserves the previous confirmed snapshot", async () => {
 const result = await refreshNordicCatalogue(seed, {now, fetchImpl: async () => new Response("No timetable", {status: 404}), report: () => {}});
 assert.deepEqual(result.facilities[0].sections[0], seed.facilities[0].sections[0]);
});
