import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { aquaramaHoursUrl, aquaramaId, parseAquaramaPool } from "../scripts/norwegian-aquarama-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const card = (name, times) => `<div class="card_grid_custom"><h2>${name}</h2><div class="card_content_bottom">${days.map((day, i) =>
  `<div mt-day="${i+1}"><div mt-text>${day}</div><div mt-value>${times[i]}</div></div>`).join("")}</div></div>`;
const html = `<main><div class="hero_scnd_wrap"><div class="w-richtext">Her finner du oppdaterte åpningstider. Alle billetter kjøpes i resepsjonen ved ankomst. Vi har ingen plass- eller timereservasjon, og du kan bade så lenge du vil.</div></div>
${card("Badeland", ["06-21", "12-21", "06-21", "12-21", "06-21", "09-18", "09-18"])}
${card("Servering", ["11-18", "12-18", "11-18", "12-18", "11-18", "10-17", "10-17"])}
${card("Spa", ["12-21", "12-21", "12-21", "12-21", "15-21", "10-18", "10-18"])}
<div class="hero_scnd_wrap"><div class="w-richtext">Åpningstider i ferier og på helligdager kan avvike fra ordinære åpningstider.</div></div></main>`;
const now = new Date("2026-12-10T22:42:00Z");
const source = { url: aquaramaHoursUrl, checkedAt: now.toISOString() };
const feed = body => new Response(body, { headers: { "content-type": "text/html" } });

test("Aquarama publishes ordinary Badeland drop-in hours, not spa, entry cutoff or 50m lane availability", () => {
  const parsed = parseAquaramaPool(html, source, aquaramaId);
  const [swim] = parsed.hours;
  assert.equal(parsed.hours.length, 1);
  assert.equal(swim.kind, "swim");
  assert.equal(swim.poolLength, undefined);
  const section = { ...parsed, holidays: [] };
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-15"), [{ start: 720, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-19"), [{ start: 540, end: 1080 }]);
  for (const date of ["2026-12-24", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-03", "2027-01-18"]) {
    assert.equal(hoursFor(section, swim, date), null);
  }
  assert.deepEqual(hoursFor(section, swim, "2027-01-04"), [{ start: 360, end: 1260 }]);
  assert.throws(() => parseAquaramaPool(html.replace("06-21", "07-21"), source, aquaramaId), /programme/u);
  assert.throws(() => parseAquaramaPool(html, { ...source, checkedAt: "2027-01-17T23:00:00Z" }, aquaramaId), /needs review/u);
});

test("Aquarama refresh preserves visitor facts and last-good section on missing or changed evidence", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(facility => facility.id === aquaramaId);
  assert.equal(seed.facilities.length, 1);
  const old = structuredClone(seed);
  delete old.facilities[0].sections[0].sources.visit;
  old.facilities[0].sections[0].visit.notes = [];
  old.facilities[0].sections[0].visit.links.pop();
  const good = await refreshNordicCatalogue(old, { now, reviewedSeed: seed, report() {}, fetchImpl: async url => {
    assert.equal(url, aquaramaHoursUrl);
    return feed(html);
  } });
  const section = good.facilities[0].sections[0];
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  assert.match(section.visit.notes[0], /50 m svømming er ikke alltid tilgjengelig/u);
  assert.ok(section.visit.links.some(link => link.url.endsWith("/idrettsbasseng/svomming")));
  const later = new Date("2026-12-11T00:00:00Z");
  for (const response of [
    () => new Response("Not found", { status: 404 }),
    () => feed(html.replace("Åpningstider i ferier", "Andre åpningstider i ferier")),
  ]) {
    const failed = await refreshNordicCatalogue(good, { now: later, report() {}, fetchImpl: async () => response() });
    assert.deepEqual(failed.facilities[0].sections[0], section);
  }
});
