import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { santasportId, santasportUrl } from "../scripts/santasport-pool-hours.mjs";

const html = `<h1>Kylpylä</h1>
<div class="child-module-editor"><section><h3>Aukioloajat</h3></section></div>
<div class="child-module-time_list"><section class="time-list-container">
<div class="time-list">
<div class="time-row-container"><div class="name">ma - pe</div><div class="time">14:00 &#8211; 21:00</div></div>
<div class="time-row-container"><div class="name">la - su</div><div class="time">12:00 &#8211; 19:00</div></div>
<div class="time-row-container"><div class="name">Aamu-uinti (ma - pe)</div><div class="time">6:30 &#8211; 8:00</div></div>
<div class="time-row-container"><div class="name">Aamu-uinti (la - su)</div><div class="time">7:30 &#8211; 9:00</div></div>
</div>
<div class="additional-info"><p>Allasosasto tyhjennetään 15 minuuttia ennen sulkemisaikaa.<!--StartFragment --><!--EndFragment --><br />
Joulun aikana 21.12.2026&#8211;8.1.2027: aamu-uinti (ma-pe) klo 7:30&#8211;9:00. Muutoin avoinna normaalisti.</p></div>
</section></div>`;
const seed = async () => {
  const full = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...full, facilities: full.facilities.filter(venue => venue.id === santasportId) };
};
const now = new Date("2026-12-10T22:30:00Z");
const collect = (catalogue, page = html, at = now, status = 200) =>
  refreshNordicCatalogue(catalogue, { now: at, report: () => {}, fetchImpl: async url => {
    assert.equal(url, santasportUrl);
    return new Response(page, { status });
  } });

test("Santasport shifts only holiday weekday mornings, with pool exit during every session", async () => {
  const venue = (await collect(await seed())).facilities[0];
  const section = venue.sections[0];
  assert.deepEqual(section.hours.map(hour => [hour.kind, hour.validFrom, hour.validTo]), [
    ["swim", "2026-12-10", "2026-12-20"], ["swim", "2026-12-21", "2027-01-08"], ["swim", "2027-01-09", "2027-01-31"],
  ]);
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  const plan = (date, minute, duration = 1) =>
    section.hours.flatMap(hour => plannedSwimWindows(section, hour, now, { date, minute, duration }));
  const status = (date, minute) => availability(venue, now, true, venue.sections, { date, minute }).kind;
  assert.equal(plan("2026-12-18", 390, 75).length, 1);
  assert.equal(plan("2026-12-18", 465).length, 0);
  assert.equal(plan("2026-12-20", 450, 75).length, 1);
  assert.equal(plan("2026-12-21", 390).length, 0);
  for (const date of ["2026-12-21", "2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-08"]) {
    assert.equal(plan(date, 450, 75)[0].lastEntry, undefined);
    assert.equal(plan(date, 525).length, 0);
    assert.equal(plan(date, 840).length, 1);
    assert.equal(plan(date, 1245).length, 0);
  }
  assert.equal(plan("2026-12-26", 450, 75).length, 1);
  assert.equal(plan("2026-12-26", 720).length, 1);
  assert.equal(plan("2026-12-26", 1125).length, 0);
  assert.equal(status("2027-01-09", 720), "open");
  assert.equal(plan("2027-01-11", 405).length, 1);
  assert.equal(plan("2027-01-11", 480).length, 0);
});

test("Santasport keeps last-good data on changed timing, scope, edition, or fetch failure", async () => {
  const prior = await collect(await seed());
  const later = new Date("2026-12-22T11:00:00Z");
  for (const [page, at, status] of [
    [html.replace("klo 7:30", "klo 6:30"), later, 200],
    [html.replace("15 minuuttia", "10 minuuttia"), later, 200],
    [html.replace("Allasosasto tyhjennetään", "Sauna tyhjennetään"), later, 200],
    [html.replace("21.12.2026", "21.12.2027"), later, 200],
    [html.replace("14:00", "15:00"), later, 200],
    [html, later, 503],
    [html, new Date("2027-01-31T22:00:00Z"), 200],
  ]) assert.deepEqual((await collect(prior, page, at, status)).facilities[0], prior.facilities[0]);
});
