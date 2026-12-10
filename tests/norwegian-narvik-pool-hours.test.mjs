import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { narvikPools } from "../scripts/norwegian-narvik-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, swimDurations } from "../src/availability.ts";
import { plannedVisit } from "../src/html.ts";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const captured = [
  [
    "Mandag:",
    "kl. 16.00–18.00 (Fellesbad)",
    "kl. 18.00–20:00 (Voksenbad)*",
    "Torsdag:",
    "kl. 12.30–14.00 (Voksenbad (fra 18 år)",
    "kl. 14.00–15.00 (Honnørbad)",
    "kl. 16.00–20.00 (Fellesbad)*",
    "Fredag:",
    "kl. 12.30–14.00 (Babybad (0-2 år) (Garderobetid fra klokken 13.30-14.00. Ut av garderobe til neste økt).",
    "kl. 14.00–15.00 (Damebad m/ Aqua Aerobic)",
    "kl. 16.00–20.00 (Fellesbad)*",
    "Lørdag:",
    "Siste lørdagen i måneden kl. 10.00–13.30",
    "Garderobetid: 30 minutter før stenging."
  ],
  [
    "Tirsdag og torsdag:",
    "17.00–19.00 Fellesbad",
    "19.00–21.00 Voksensvømming (fra 16 år)"
  ],
  [
    "Mandag: 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)",
    "Tirsdag: 07.00-08.30 (morgenbad). 17.00–21.00 (lekedag, siste innslipp 20.00).",
    "Onsdag: 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)",
    "Torsdag: 07.00-08.30 (morgenbad). 17.00–21.00 (voksensvømming, siste innslipp 20.00).",
    "Fredag: 15.30-17.00 (babybad). 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)"
  ]
];
const pages = Object.fromEntries(narvikPools.map(({ id }, i) => {
  const name = id.split("-")[1];
  return [id, `<main><h1>${name[0].toUpperCase()+name.slice(1)} svømmehall</h1>
    <p>Badetiden er 1 time.</p><h2>Åpningstider:</h2><ul><li>
    <ul>${captured[i].map(row => `<li>${row}</li>`).join("")}</ul></li>
    <li>Fellesbad refererer til åpne badetider hvor alle aldersgrupper</li></ul></main>`];
}));
const now = new Date("2026-12-10T22:42:00Z");
const feed = body => new Response(body, { headers: { "content-type": "text/html" } });
const periods = (section, d) => hoursFor(section, section.hours[0], d);
const json = file => readFile(new URL(file, import.meta.url), "utf8").then(JSON.parse);

test("Narvik cohort publishes only ordinary general swim intervals and no inferred admissions or Christmas", () => {
  assert.equal(new Set(norwegianPools.map(({ id }) => id)).size, norwegianPools.length);
  const a = narvikPools.map(({ id, url, parse }) => {
    const source = { url: url(id), checkedAt: now.toISOString() };
    const section = { ...parse(pages[id], source, id), holidays: [] };
    assert.equal(section.hours[0].facilityOnly, true);
    assert.deepEqual(section.exceptions, []);
    assert.deepEqual(section.hours[0].week.flat().map(item => Object.keys(item)), section.hours[0].week.flat().map(() => ["start", "end"]));
    assert.equal(periods(section, "2026-12-24"), null);
    assert.equal(periods(section, "2026-12-26"), null);
    assert.equal(periods(section, "2027-01-03"), null);
    assert.throws(() => parse(pages[id], { ...source, checkedAt: "2026-12-20T23:00:00Z" }, id), /edition/u);
    assert.throws(() => parse(pages[id].replace("</main>", "<p>Midlertidig stengt</p></main>"), source, id), /changed/u);
    assert.throws(() => parse(pages[id].replace("<ul><li>", "<ul hidden><li>"), source, id), /changed/u);
    return section;
  });
  assert.deepEqual(periods(a[0], "2026-12-14"), [{ start: 960, end: 1080 }]);
  assert.deepEqual(periods(a[0], "2026-12-17"), [{ start: 960, end: 1170 }]);
  assert.deepEqual(periods(a[1], "2026-12-15"), [{ start: 1020, end: 1140 }]);
  assert.deepEqual(periods(a[2], "2026-12-15"), [{ start: 420, end: 510 }]);
  assert.deepEqual(periods(a[2], "2026-12-18"), [{ start: 1020, end: 1170 }]);
});

test("Narvik independent source failure leaves the prior section untouched while siblings refresh", async () => {
  const seed = await json("../public/pilots/no/catalog.v1.json");
  const old = { ...seed, facilities: seed.facilities.filter(({ id }) => Object.hasOwn(pages, id)) };
  assert.equal(old.facilities.length, 3);
  assert.deepEqual(old.facilities.map(({ sections }) => sections[0].hours.length).sort(), [0, 1, 1]);
  const asMap = state => Object.fromEntries(state.facilities.map(({ id, sections }) => [id, sections[0]]));
  const refresh = (data, instant, fails = []) => refreshNordicCatalogue(data, { now: instant, report() {}, fetchImpl: async url => {
    const pool = narvikPools.find(p => p.url(p.id) === url);
    assert.ok(pool, url);
    if (fails.includes(pool.id)) return new Response("source unavailable", { status: 503 });
    return feed(pages[pool.id]);
  } });
  const result = await refresh(old, now);
  const sections = asMap(result);
  const bjerkvik = result.facilities.find(venue => venue.id === "no-bjerkvik-svommehall");
  assert.ok(bjerkvik.sections[0].pools.some(pool => pool.length === 25));
  const lookup = (filters = {}) =>
    findFacilities([bjerkvik], { ...initialFilters(), ...filters }, "availability", undefined, now, true);
  const plan = { date: "2026-12-15", minute: 1050, duration: 30 };
  assert.equal(lookup({ length: 25 }).length, 1);
  assert.equal(lookup({ plan }).length, 1);
  assert.equal(lookup({ plan, length: 25 }).length, 0);
  assert.equal(lookup({ plan: { ...plan, length: 25 } }).length, 0);
  // Both sources specify a one-hour visit cap. The planner and deep-link
  // UI share this allowlist; revise the data model before exposing more.
  assert.deepEqual(swimDurations, [30, 45, 60]);
  const deepLink = (when, duration) => plannedVisit(new URLSearchParams({ when, duration }));
  for (const [id, when] of [
    ["no-bjerkvik-svommehall", "2026-12-15T17:30"],
    ["no-narvik-svommehall", "2026-12-14T17:30"],
  ]) {
    const venue = result.facilities.find(candidate => candidate.id === id);
    const visit = deepLink(when, "60");
    assert.equal(visit.duration, 60);
    assert.equal(deepLink(when, "90").duration, undefined);
    assert.match(venue.sections[0].hours[0].notes[0], /^Badetiden er én time\./u);
    assert.equal(findFacilities([venue], { ...initialFilters(), plan: visit }, "availability", undefined, now, true).length, 1);
  }
  assert.deepEqual(Object.values(sections).map(section => section.sources.hours.checkedAt), Array(3).fill(now.toISOString()));
  const later = new Date("2026-12-11T00:00:00Z");
  const failId = "no-ballangen-svommehall";
  const partial = asMap(await refresh(result, later, [failId]));
  assert.deepEqual(partial[failId], sections[failId]);
  for (const id of ["no-bjerkvik-svommehall", "no-narvik-svommehall"]) assert.equal(partial[id].sources.hours.checkedAt, later.toISOString());
});
