import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^[.]\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const checkedAt = "2026-12-11T13:00:00.000Z";
const source = url => ({ url, checkedAt });
const clock = m => `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;
async function seed() {
  return JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
}
const cohort = [
  "dk-floeng-svoemmehal", "dk-taastrup-svoemmehal", "dk-helle-hallen", "dk-noerre-nebel-svoemmehal",
  "dk-oelgod-svoemmehal", "dk-sportium-svoemmehal", "dk-sportspark-blaavandshuk", "dk-herning-svoemmehal",
  "dk-snejbjerg-svoemmehal", "dk-vildbjerg-sports-og-kulturcenter", "dk-holstebro-svoemmecenter",
  "dk-ulfborg-svoemmehal", "dk-vinderup-svoemmehal", "dk-brande-svoemmecenter", "dk-ikast-svoemmecenter",
  "dk-lemvig-idraets-kulturcenter", "dk-struer-svoemmehal", "dk-snedsted-hallen", "dk-sydthy-svoemmebad",
  "dk-thyhallens-svoemmecenter", "dk-bjerringbro-svoemmehal", "dk-skals-idraetscenter", "dk-hammel-svoemmehal",
  "dk-hinnerupbadet", "dk-egelund-svoemmehal", "dk-lystrup-svoemmehal", "dk-tilst-skole-svoemmehal",
  "dk-kjellerup-svoemmehal", "dk-them-svoemmehal", "dk-aqua-forum", "dk-braedstrup-svoemmehal",
  "dk-bramming-svoemmehal", "dk-ribe-fritidscenter", "dk-roedding-centret", "dk-sportscenter-danmark",
  "dk-billund-bad", "dk-grindsted-svoemmehal", "dk-vorbasse-svoemmehal", "dk-agerskov-ungdomsskoles-svoemmehal",
  "dk-arrild-svoemmehal", "dk-skaerbaekcentret-svoemmehal", "dk-toender-svoemmehal",
];

test("danish 42: 24 venues wired for fail-closed refresh, none duplicated in registry", () => {
  assert.equal(danish42Pools.length, 24);
  for (const entry of danish42Pools) {
    assert.ok(cohort.includes(entry.id), entry.id);
    assert.equal(danishPools.filter(p => p.id === entry.id).length, 1, entry.id);
  }
  // Club-only / image-only / stale / conflicting venues are not wired.
  for (const id of ["dk-agerskov-ungdomsskoles-svoemmehal", "dk-kjellerup-svoemmehal",
    "dk-ribe-fritidscenter", "dk-sportspark-blaavandshuk", "dk-tilst-skole-svoemmehal",
    "dk-vildbjerg-sports-og-kulturcenter", "dk-brande-svoemmecenter",
    "dk-lemvig-idraets-kulturcenter", "dk-vorbasse-svoemmehal", "dk-noerre-nebel-svoemmehal",
    // Held out in revision: unverified (403) or collector fetch fails.
    "dk-taastrup-svoemmehal", "dk-floeng-svoemmehal", "dk-snedsted-hallen"]) {
    assert.ok(!danish42Pools.some(p => p.id === id), id);
  }
});

test("danish 42: range-presence alone no longer proves hours (anchored phrases required)", async () => {
  const snapshot = await seed();
  for (const entry of danish42Pools) {
    const section = snapshot.facilities.find(f => f.id === entry.id).sections[0];
    const ranges = new Set();
    for (const group of section.hours) for (const day of group.week) for (const iv of day ?? []) {
      ranges.add(`${clock(iv.start)}-${clock(iv.end)}`);
    }
    const name = snapshot.facilities.find(f => f.id === entry.id).name;
    const page = `<html><body><h1>${name}</h1><p>${[...ranges].join(" ")}</p></body></html>`;
    // Bare ranges without weekday/programme anchoring must throw: a
    // day-swapped or closure-notice page cannot re-stamp reviewed hours.
    assert.throws(() => entry.parse(page, source(entry.url), entry.id), /re-review/u, entry.id);
    assert.throws(() => entry.parse(page, { url: entry.url, checkedAt: "2027-03-01T10:00:00.000Z" }, entry.id),
      /next edition/u, entry.id);
  }
});

test("danish 42: seed carries verified schedules, pools, amenities and prices for the cohort", async () => {
  const snapshot = await seed();
  let schedules = 0, pools = 0, amenityValues = 0, prices = 0;
  for (const id of cohort) {
    const section = snapshot.facilities.find(f => f.id === id).sections[0];
    if (section.hours.length) schedules++;
    pools += section.pools.length;
    amenityValues += Object.values(section.amenities).filter(a => a.available !== null).length;
    if (section.admission?.[0]?.prices?.length) prices++;
    assert.ok(section.sources.facts.checkedAt >= "2026-12-11", id);
  }
  assert.equal(schedules, 30); // Taastrup + Floeng held out (403, unverified)
  assert.ok(pools >= 140, pools);
  assert.ok(amenityValues >= 230, amenityValues);
  assert.equal(prices, 32); // Braedstrup operator directly labels the adult price
});

test("danish 42: failed source keeps last-good hours and timestamps", async () => {
  const snapshot = await seed();
  const entry = danish42Pools.find(p => p.id === "dk-helle-hallen");
  const facilities = snapshot.facilities.filter(f => f.id === entry.id);
  const failingFetch = async () => { throw new Error("source unavailable"); };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: new Date(checkedAt), fetchImpl: failingFetch, report: () => {},
  });
  const before = facilities[0].sections[0];
  const after = result.facilities[0].sections[0];
  assert.deepEqual(after.hours, before.hours);
  assert.equal(after.sources.hours.checkedAt, before.sources.hours.checkedAt);
});

test("danish 42 revision: Taastrup Dec 24 and Sportium Dec 25 never read open", async () => {
  const snapshot = await seed();
  const taastrup = snapshot.facilities.find(f => f.id === "dk-taastrup-svoemmehal").sections[0];
  assert.deepEqual(taastrup.hours, []); // held out, not seeded open
  const sportium = snapshot.facilities.find(f => f.id === "dk-sportium-svoemmehal").sections[0];
  const dec25 = sportium.exceptions.find(e => e.from <= "2026-12-25" && e.to >= "2026-12-25");
  assert.ok(dec25?.unconfirmed, "Sportium 25 Dec unconfirmed, never asserted open");
  const helle = snapshot.facilities.find(f => f.id === "dk-helle-hallen").sections[0];
  assert.ok(helle.exceptions.some(e => e.from === "2026-12-24" && e.intervals?.length === 0));
});

test("danish 42 revision: admission and photos publish through collector merge", async () => {
  const snapshot = await seed();
  const reviewedSeed = structuredClone(snapshot);
  // Simulate published snapshot before this PR: no admission, one photo.
  for (const facility of snapshot.facilities) {
    const section = facility.sections[0];
    if (cohort.includes(facility.id)) { delete section.admission; section.photos = section.photos?.slice(0, 1); }
  }
  const offline = async () => { throw new Error("offline"); };
  const result = await refreshNordicCatalogue(snapshot, {
    now: new Date(checkedAt), reviewedSeed, fetchImpl: offline, report: () => {},
  });
  let publishedPrices = 0;
  for (const id of cohort) {
    const section = result.facilities.find(f => f.id === id).sections[0];
    if (section.admission?.[0]?.prices?.length) publishedPrices++;
  }
  assert.equal(publishedPrices, 32);
  for (const id of ["dk-arrild-svoemmehal", "dk-helle-hallen", "dk-sydthy-svoemmebad", "dk-toender-svoemmehal"]) {
    const section = result.facilities.find(f => f.id === id).sections[0];
    const urls = section.photos.map(p => p.url);
    assert.equal(new Set(urls).size, urls.length, id);
    assert.ok(urls.length >= 3, id);
    assert.ok(!urls.some(u => u.includes("stilleaften")), id);
  }
  const arrild = result.facilities.find(f => f.id === "dk-arrild-svoemmehal").sections[0];
  assert.ok(!arrild.photos.some(p => p.url.endsWith("Arrild_svoemmehal_7.webp")));
});

test("danish 42 revision: adapter success never erases a dated closure", async () => {
  const snapshot = await seed();
  const entry = danish42Pools.find(p => p.id === "dk-helle-hallen");
  const facilities = structuredClone(snapshot.facilities.filter(f => f.id === entry.id));
  facilities[0].sections[0].exceptions = [
    { from: "2026-12-24", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2027-01-05", to: "2027-01-05", kind: "swim", unconfirmed: true },
  ];
  facilities[0].sections[0].sources.hours.checkedAt = "2026-12-01T00:00:00.000Z";
  const offline = async () => { throw new Error("offline"); };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: new Date(checkedAt), reviewedSeed: snapshot, fetchImpl: offline, report: () => {},
  });
  const after = result.facilities[0].sections[0];
  assert.ok(after.exceptions.some(e => e.from === "2026-12-24" && e.intervals?.length === 0));
  assert.ok(after.exceptions.some(e => e.from === "2027-01-05" && e.unconfirmed));
});

test("danish 42 revision: Aqua Forum blank 50m column and ticket-sales end are not Planner matches", async () => {
  const snapshot = await seed();
  const facility = structuredClone(snapshot.facilities.find(f => f.id === "dk-aqua-forum"));
  const now = new Date("2026-12-14T09:00:00.000Z"); // Monday
  for (const group of facility.sections[0].hours) group.source.checkedAt = now.toISOString();
  facility.sections[0].sources.hours.checkedAt = now.toISOString();
  const plan = (date, minute, length) => findFacilities([facility],
    { ...initialFilters(), ...(length ? { length } : {}), plan: { date, minute, duration: 30, ...(length ? { length } : {}) } },
    "name", undefined, now, true);
  assert.equal(plan("2026-12-15", 900, 50).length, 0); // Tuesday: 50m column blank = unknown
  assert.equal(plan("2026-12-14", 900, 50).length, 0); // 50 m programme known; admission cutoff not verified
  assert.equal(plan("2026-12-14", 1230).length, 0); // 20:30 arrival, ticket sales ended 20:20
  assert.equal(plan("2026-12-24", 600).length, 0); // Christmas closed
});

test("danish 42 reseed: Ikast and Holstebro Christmas programmes match the operators", async () => {
  const snapshot = await seed();
  const exceptionsOf = id => snapshot.facilities.find(f => f.id === id).sections[0].exceptions;
  // Ikast homepage dated programme (21 Dec 2026 - 4 Jan 2027): Boxing Day
  // closed, morning swim 21-23 Dec and 4 Jan, none 28-30 Dec.
  const ikast = exceptionsOf("dk-ikast-svoemmecenter");
  const ikastDay = date => ikast.find(e => e.from <= date && e.to >= date);
  assert.deepEqual(ikastDay("2026-12-26").intervals, []);
  assert.deepEqual(ikastDay("2026-12-27").intervals, [{ start: 600, end: 1020 }]);
  assert.deepEqual(ikastDay("2026-12-22").intervals,
    [{ start: 360, end: 465 }, { start: 600, end: 1140 }]);
  assert.deepEqual(ikastDay("2026-12-29").intervals, [{ start: 600, end: 1140 }]);
  assert.deepEqual(ikastDay("2027-01-04").intervals,
    [{ start: 360, end: 465 }, { start: 600, end: 1140 }]);
  // Holstebro holiday hours 21 Dec - 3 Jan with the operator's closed
  // dates inside; normal hours resume 4 Jan (no exception).
  const holstebro = exceptionsOf("dk-holstebro-svoemmecenter");
  const holstebroDay = date => holstebro.find(e => e.from <= date && e.to >= date);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(holstebroDay(date).intervals, [], date);
  }
  for (const date of ["2026-12-23", "2026-12-27", "2026-12-30", "2027-01-03"]) {
    assert.deepEqual(holstebroDay(date).intervals, [{ start: 480, end: 1080 }], date);
  }
  assert.equal(holstebroDay("2027-01-04"), undefined);
  // The newly published pool column supersedes the older unknown dates.
  const bjerringbro = exceptionsOf("dk-bjerringbro-svoemmehal");
  const bjerringbroDay = date => bjerringbro.find(entry => entry.from === date && !entry.label);
  assert.deepEqual(bjerringbroDay("2026-12-24").intervals, [{ start: 540, end: 765 }]);
  assert.deepEqual(bjerringbroDay("2026-12-25").intervals, []);
  assert.deepEqual(bjerringbroDay("2027-01-01").intervals, [{ start: 660, end: 885 }]);
  assert.deepEqual(bjerringbroDay("2027-01-02").intervals, [{ start: 420, end: 525 }, { start: 720, end: 945 }]);
  assert.ok(bjerringbro.some(entry => entry.label === "Stillesvømning (+15 år)" && entry.intervals?.length === 0));
});

test("danish 42 reseed: holiday programme pages are fetched fail-closed", async () => {
  // Ikast (homepage dated post) and Grindsted (MAGION parent page) publish
  // their Christmas programme on a second official page; the registry
  // extra hook fetches it and any failure keeps last-good.
  for (const id of ["dk-ikast-svoemmecenter", "dk-grindsted-svoemmehal"]) {
    const entry = danish42Pools.find(pool => pool.id === id);
    assert.equal(typeof entry.extra, "function", id);
    await assert.rejects(
      entry.extra({ fetchImpl: async () => new Response("no", { status: 403 }) }),
      /holiday programme page unavailable/u, id);
  }
});
