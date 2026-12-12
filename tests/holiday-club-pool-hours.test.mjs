import test from "node:test";
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { holidayClubPools } from "../scripts/holiday-club-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const common = "<p>Lipunmyynti sulkeutuu tuntia aiemmin ja altaat suljetaan 30 minuuttia ennen kylpylän ilmoitettua sulkeutumisaikaa.</p>";
const fixtures = [
  "<h1>Sallan kylpylä</h1><ul><li>ma - su klo 14-20</li></ul>" + common,
  "<h1>Katinkullan kylpylä ja hoidot</h1><p>Kylpylä avoinna su–to klo 11–20 ja pe–la klo 11–21.</p><p>Huom! 20.12.-9.1.avoinna päivittäin klo 11-21</p>" + common,
  "<h1>Kuusamon Tropiikin kylpylä ja hoidot</h1><ul><li>Ma-Su kello 12-20</li><li>24.12.2026 kello 10-15</li></ul><p>Sisäänpääsy sulkeutuu tuntia ennen sulkemisaikaa. Allasosasto sulkeutuu 30 min ennen sulkemisaikaa. Saunat sulkeutuvat 15 minuuttia ennen sulkemista. Pukutiloista tulee olla poistunut kylpylän sulkeutuessa.</p>",
];
const now = new Date("2026-12-10T21:32:30Z");
const getFixture = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: holidayClubPools.map(entry => snapshot.facilities.find(f => f.id === entry.id)) };
};
const christmasProgramme = "<p>10.00–17.00 Savusauna lämpimänä kylpylälipun ostaneille (kylpylä auki klo 10–18)</p>";
const refresh = (data, input, time = now) => refreshNordicCatalogue(data, {
  now: time, report: () => {},
  // Filter pages use download, not fetchImpl: serve fixtures / fail closed.
  download: async url => {
    const index = holidayClubPools.findIndex(entry => entry.url === url);
    if (index < 0) throw new Error("Changed or missing filter page");
    return input[index];
  },
  fetchImpl: async url => new Response(
    url === "https://www.holidayclubresorts.com/joulu" ? christmasProgramme
      : input[holidayClubPools.findIndex(entry => entry.url === url)], { status: 200 }),
});
test("Holiday Club separates entry from pool end and does not infer holiday windows", async () => {
  const snapshot = await refresh(await getFixture(), fixtures);
  const [salla, kat, kuus] = snapshot.facilities.map(f => f.sections[0]);
  const check = (section, date, minute, duration) => plannedSwimWindows(section, section.hours[1], now, { date, minute, duration });
  assert.equal(check(salla, "2026-12-14", 1130, 40).length, 1);
  assert.equal(check(salla, "2026-12-14", 1140, 15).length, 0);
  assert.equal(check(salla, "2026-12-24", 900, 30).length, 0);
  assert.equal(check(kat, "2026-12-24", 800, 30).length, 1);
  assert.equal(check(kat, "2026-12-24", 1030, 30).length, 0);
  assert.equal(check(kat, "2026-12-25", 1190, 40).length, 1);
  assert.equal(check(kuus, "2026-12-24", 830, 40).length, 1);
  assert.equal(check(kuus, "2026-12-24", 840, 15).length, 0);
});
test("Holiday Club retains last-good timestamps when a source cutoff changes", async () => {
  const prior = await refresh(await getFixture(), fixtures);
  const changed = [fixtures[0].replace("30 minuuttia", "15 minuuttia"), fixtures[1], fixtures[2]];
  const result = await refresh(prior, changed, new Date("2026-12-11T21:32:30Z"));
  assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
  assert.notEqual(result.facilities[1].sections[0].sources.hours.checkedAt, prior.facilities[1].sections[0].sources.hours.checkedAt);
});

test("Katinkulta spa hours do not confirm a 25 m swim during pool activities", async () => {
  const snapshot = await refresh(await getFixture(), fixtures);
  const venue = snapshot.facilities.find(f => f.id === "fi-katinkullan-kylpyla");
  const search = length => findFacilities([venue], {
    ...initialFilters(), length, plan: { date: "2026-12-25", minute: 845, duration: 30 },
  }, "name", undefined, now, true);
  assert.equal(search(0).length, 1);
  assert.equal(search(25).length, 0);
});

test("The verified indoor leisure basin reaches the live seed without replacing the retained lap basin", async () => {
  const reviewedSeed = await getFixture();
  const prior = structuredClone(reviewedSeed);
  const old = prior.facilities.find(f => f.id === "fi-katinkullan-kylpyla").sections[0];
  const lap = old.pools[0];
  old.pools = [lap];
  delete old.sources.poolMeasurements;
  const result = await refreshNordicCatalogue(prior, { reviewedSeed, canStartSource: () => false, report: () => {} });
  const s = result.facilities.find(f => f.id === "fi-katinkullan-kylpyla").sections[0];
  assert.deepEqual(s.pools, [lap, { name: "Roomalainen allas", kind: "leisure" },
    { name:"Poreallas", kind:"leisure", quantity:2 }, { name:"Kylmä-kuuma-allas", kind:"leisure" },
    { name:"Lastenallas", kind:"leisure", temperature:32,
      temperatureSource:{ url:"https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/katinkulta/kylpyla-ja-hoidot/",
        checkedAt:"2026-12-12T13:30:00.000Z" } }]);
});
