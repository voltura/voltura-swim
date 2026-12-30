import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { mikkeliPools } from "../scripts/mikkeli-pool-hours.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const now = new Date("2026-12-10T21:00:00Z");
const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url)));
seed.facilities = seed.facilities.filter(facility => mikkeliPools.some(pool => pool.id === facility.id));
const assets = [
  ["Viihdeuimala Rantakeidas", "RK-poikkeavat-aukioloajat-2026-2027-pptx.pdf",
    "43695dcd9e1844adafb86767c3588efd0c5bdd9c9448c1e1505ac68480e7b6e8",
    "ma-pe 13.15-20.30<br>ti ja to 7.00-9.15<br>la-su 11.00-18.00 Lipunmyynti päättyy 60 minuuttia ja uintiaika 30 minuuttia ennen sulkemista. Aamu-uinneille<br>vain kausi- ja sarjakorteilla."],
  ["Naisvuoren uimahallin aukioloajat", "NV-poikkeavat-aukioloajat-2026-2027-1.pdf",
    "998c28c8df25d6dd03caaee83225aa419a7ae99eeaad53009e05fac4194f4b4a",
    "Maanantai – torstai 14.15-20.00 Perjantaisin 13.30-20.00 Lauantaisin naistenuinti klo 12.00-13.00 ja yleisöuinti 13.00-18.00 (syys-maaliskuu) Aamu-uinnit maanantaina, keskiviikkona ja perjantaina 6.00-8.15 Kassa sulkeutuu tuntia ennen ja uinti- ja kuntosaliaika päättyy 30 minuuttia ennen uimahallin sulkeutumista."],
];
const pdfUrl = asset => "https://mikkeli.fi/wp-content/uploads/2026/06/" + asset[1];
const html = asset => '<main><h1>' + asset[0] + '</h1><p>' + asset[3] + '</p><a href="' + pdfUrl(asset) + '">2026–2027</a></main>';
const source = pool => ({ url: pool.url, checkedAt: now.toISOString() });
const section = index => {
  const pool = mikkeliPools[index], input = assets[index];
  return pool.parse(html(input), source(pool), pool.id, input[2]);
};

test("Mikkeli publishes only supported facility swimming and exact 2026–27 dates", () => {
  const [rant, nais] = [section(0), section(1)];
  const spans = (value, date) => hoursFor(value, value.hours[0], date)?.map(({start, end}) => [start, end]);
  assert.deepEqual(spans(rant, "2026-12-15"), [[795,1170],[1170,1200]]);
  assert.deepEqual(spans(rant, "2026-12-29"), [[660,1170],[1170,1200]]);
  assert.deepEqual(hoursFor(rant, rant.hours[0], "2026-12-14"), []);
  assert.deepEqual(spans(rant, "2027-01-01"), [[660,1020],[1020,1050]]);
  assert.deepEqual(spans(nais, "2026-12-19"), [[720,780],[780,1020],[1020,1050]]);
  assert.equal(hoursFor(nais, nais.hours[0], "2026-12-19")[0].restricted, true);
  assert.deepEqual(hoursFor(nais, nais.hours[0], "2026-12-26"), []);
  assert.deepEqual(spans(nais, "2026-12-31"), [[720,960],[960,990]]);
  assert.deepEqual(hoursFor(nais, nais.hours[0], "2027-01-01"), []);
  assert.deepEqual(spans(nais, "2027-01-07"), [[855,1140],[1140,1170]]);
  assert.deepEqual(spans(rant, "2027-01-07"), [[795,1170],[1170,1200]]);
  assert.deepEqual(spans(nais, "2027-01-09"), [[720,780],[780,1020],[1020,1050]]);
  assert.deepEqual(spans(rant, "2027-02-22"), [[720,1170],[1170,1200]]);
  assert.deepEqual(spans(rant, "2027-02-26"), [[795,1170],[1170,1200]]);
  assert.deepEqual(spans(nais, "2027-03-12"), [[870,1140],[1140,1170]]);
  assert.deepEqual(spans(nais, "2027-03-13"), [[720,780],[780,1020],[1020,1050]]);
  assert.deepEqual(spans(nais, "2027-03-27"), []);
  assert.deepEqual(spans(rant, "2027-03-29"), [[660,1020],[1020,1050]]);
  assert.equal(hoursFor(nais, nais.hours[0], "2027-04-01"), null);
  assert.ok([rant, nais].every(data => !data.hours.some(group => group.kind === "entry")));
  // Entry exceptions mirror the seeded Christmas rows so refresh cannot
  // erase proven last-entry times (ticket sales end close-60).
  const entry = (value, date) => value.exceptions.find(e => e.kind === "entry" && e.from === date)?.intervals;
  assert.deepEqual(entry(rant, "2026-12-24"), []);
  assert.deepEqual(entry(rant, "2026-12-28"), [{start:660,end:1170}]);
  assert.deepEqual(entry(rant, "2026-12-31"), [{start:660,end:900}]);
  assert.deepEqual(entry(rant, "2027-01-06"), [{start:660,end:1020}]);
  assert.ok([rant, nais].every(data => data.hours[0].facilityOnly));
});

test("Mikkeli rejects a changed PDF or conflicting HTML and retains unchanged last-good schedule", async () => {
  for (const [i, pool] of mikkeliPools.entries()) {
    const asset = assets[i];
    const facility = seed.facilities.find(candidate => candidate.id === pool.id);
    const prior = facility.sections[0];
    const parsed = section(i);
    Object.assign(prior, {hours: parsed.hours, exceptions: parsed.exceptions, sources: {
      ...prior.sources, hours: source(pool), hoursSupplement: parsed.hoursSupplement,
    }});
    assert.throws(() => pool.parse(html(asset).replace(asset[0], "Wrong venue"), source(pool), pool.id, asset[2]), /listing changed/);
  }
  for (const code of [200, 404]) {
    const result = await refreshNordicCatalogue(seed, {
      now: new Date("2026-12-11T21:00:00Z"), report: () => {},
      // Filter pages use download, not fetchImpl: serve only the timetable
      // fixtures so no live filter page can change amenities in this test.
      download: async url => {
        const index = mikkeliPools.findIndex(pool => pool.url === url);
        if (index < 0) throw new Error("Changed or missing filter page");
        return html(assets[index]);
      },
      fetchImpl: async url => {
        const index = mikkeliPools.findIndex(pool => pool.url === url);
        return index >= 0 ? new Response(html(assets[index])) : new Response("Changed or missing", {status: code});
      },
    });
    for (const prior of seed.facilities) assert.deepEqual(result.facilities.find(f => f.id === prior.id).sections[0], prior.sections[0]);
  }
});

test("Mikkeli directory uses walk-up sales cutoff without implying a physical admission gate", () => {
  for (const [index, day, cutoff, holiday, holidayCutoff] of [
    [0, "2026-12-15", 1170, "2026-12-26", 1020], [1, "2026-12-19", 1020, "2026-12-31", 960],
  ]) {
    const pool = mikkeliPools[index], parsed = section(index);
    const venue = structuredClone(seed.facilities.find(candidate => candidate.id === pool.id));
    const visit = venue.sections[0];
    Object.assign(visit, { ...parsed, sources: { ...visit.sources, hours: source(pool) } });
    const check = (date, minute, duration, length) => findFacilities([venue], {
      ...initialFilters(), length, plan: { date, minute, duration, length },
    }, "nearest-open", { lat: 61.68, lon: 27.27 }, now, true).length;
    assert.equal(check(day, cutoff - 10, 30), 1);
    assert.equal(check(day, cutoff, 30), 0);
    assert.equal(check(day, cutoff - 10, 30, 25), 0);
    assert.equal(check(holiday, holidayCutoff - 30, 30), 1);
    assert.equal(check(holiday, holidayCutoff, 30), 0);
    // Existing dated planner behavior is conservative for an already admitted swim.
    assert.equal(check(holiday, holidayCutoff - 10, 30), 0);
    assert.equal(availability(venue, now, true, [visit], {date: day, minute: cutoff - 10}).kind, "open");
    assert.notEqual(availability(venue, now, true, [visit], {date: day, minute: cutoff}).kind, "open");
    const windows = plannedSwimWindows(visit, visit.hours[0], now, { date: day, minute: cutoff - 10, duration: 30 });
    assert.equal(windows[0].end, cutoff + 30);
    assert.equal(windows[0].lastEntry, undefined);
  }
});
