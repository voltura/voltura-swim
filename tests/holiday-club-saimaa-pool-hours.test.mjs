import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { saimaaId, saimaaUrl } from "../scripts/holiday-club-saimaa-pool-hours.mjs";

const html = `<h1>Saimaan Rauhan kylpylä ja hoidot</h1><div class="editor-content-wrap">
<h3>Kylpylän aukioloajat</h3>
<p>Allasosasto ja saunamaailma suljetaan 30 minuuttia ennen kylpylän sulkeutumisaikaa. Pidätämme oikeudet muutoksiin.</p>
<div class="accordion-inner">
<p>Kylpylän aukioloajat 23.12. asti ja 3.1. alkaen</p><ul><li>Ma–to 12–20</li><li>Pe 12–21</li><li>La 10–21</li><li>Su 10–18</li></ul>
<p>Saunamaailma 23.12. asti</p><ul><li>Avataan klo 12.</li></ul>
<p>Kylpylän aukioloajat 24.12.–2.1.</p><ul><li>Ma-su 10–21</li></ul>
<p>Saunamaailma 24.12.–2.1.</p><ul><li>Ma-su 12–20.30</li><li>Joulupäivänä ja Tapaninpäivänä aamusauna klo 7–9</li></ul>
</div></div>`;
const seed = async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...catalogue, facilities: catalogue.facilities.filter(venue => venue.id === saimaaId) };
};
const now = new Date("2026-12-21T11:00:00Z");
const collect = (catalogue, at = now, page = html, status = 200) =>
  refreshNordicCatalogue(catalogue, { now: at, report: () => {}, fetchImpl: async url => {
    assert.equal(url, saimaaUrl);
    return new Response(page, { status });
  } });

test("Saimaa uses public water park hours, not separate sauna or building hours", async () => {
  const result = await collect(await seed());
  const venue = result.facilities[0];
  const section = venue.sections[0];
  assert.deepEqual(section.hours.map(hour => [hour.kind, hour.validFrom, hour.validTo]), [
    ["swim", "2026-12-10", "2026-12-23"], ["swim", "2026-12-24", "2027-01-02"],
    ["swim", "2027-01-03", "2027-01-31"],
  ]);
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  const plan = (date, minute, duration = 1) =>
    section.hours.flatMap(hour => plannedSwimWindows(section, hour, now, { date, minute, duration }));
  const status = (date, minute) => availability(venue, now, true, venue.sections, { date, minute }).kind;
  assert.equal(status("2026-12-23", 720), "open");
  assert.equal(plan("2026-12-23", 1169).length, 1);
  assert.equal(plan("2026-12-23", 1170).length, 0);
  assert.equal(plan("2026-12-25", 420).length, 0);
  assert.equal(status("2026-12-25", 600), "open");
  assert.equal(plan("2026-12-25", 600)[0].lastEntry, undefined);
  assert.equal(plan("2026-12-25", 1200, 30).length, 1);
  assert.equal(plan("2026-12-25", 1200, 31).length, 0);
  assert.equal(plan("2027-01-02", 1230).length, 0);
  assert.equal(plan("2027-01-03", 720).length, 1);
  assert.equal(status("2027-01-03", 720), "open");
  assert.equal(status("2027-01-06", 720), "unconfirmed");
});

test("Saimaa preserves last good hours on changed scope, changed exit, fetch errors or expired edition", async () => {
  const prior = await collect(await seed());
  const later = new Date("2026-12-22T11:00:00Z");
  for (const [at, page, code] of [
    [later, html.replace("Ma-su 10–21", "Ma-su 12–20"), 200],
    [later, html.replace("30 minuuttia", "15 minuuttia"), 200],
    [later, html.replace("Kylpylän aukioloajat 24.12.–2.1.", "Saunamaailma 24.12.–2.1."), 200],
    [later, html, 404],
    [new Date("2027-01-31T22:00:00Z"), html, 200],
  ]) assert.deepEqual((await collect(prior, at, page, code)).facilities[0], prior.facilities[0]);
});
