import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const checkedAt = "2026-12-11T10:00:00.000Z";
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

test("danish 42: 26 venues wired for fail-closed refresh, none duplicated in registry", () => {
  assert.equal(danish42Pools.length, 26);
  for (const entry of danish42Pools) {
    assert.ok(cohort.includes(entry.id), entry.id);
    assert.equal(danishPools.filter(p => p.id === entry.id).length, 1, entry.id);
  }
  // Club-only / image-only / stale / conflicting venues are not wired.
  for (const id of ["dk-agerskov-ungdomsskoles-svoemmehal", "dk-kjellerup-svoemmehal",
    "dk-ribe-fritidscenter", "dk-sportspark-blaavandshuk", "dk-tilst-skole-svoemmehal",
    "dk-vildbjerg-sports-og-kulturcenter", "dk-brande-svoemmecenter",
    "dk-lemvig-idraets-kulturcenter", "dk-vorbasse-svoemmehal", "dk-noerre-nebel-svoemmehal"]) {
    assert.ok(!danish42Pools.some(p => p.id === id), id);
  }
});

test("danish 42: parser returns reviewed hours only while every range stays on the page", async () => {
  const snapshot = await seed();
  for (const entry of danish42Pools) {
    const section = snapshot.facilities.find(f => f.id === entry.id).sections[0];
    const ranges = new Set();
    for (const group of section.hours) for (const day of group.week) for (const iv of day ?? []) {
      ranges.add(`${clock(iv.start)}-${clock(iv.end)}`);
    }
    const name = snapshot.facilities.find(f => f.id === entry.id).name;
    const page = `<html><body><h1>${name}</h1><p>${[...ranges].join(" ")}</p></body></html>`;
    const parsed = entry.parse(page, source(entry.url), entry.id);
    assert.ok(parsed.hours.length >= 1, entry.id);
    assert.equal(parsed.hours[0].source.checkedAt, checkedAt);
    // A changed page (one range gone) must throw, never publish stale hours.
    const broken = page.replace([...ranges][0], "00.00-00.01");
    assert.throws(() => entry.parse(broken, source(entry.url), entry.id), /re-review/u, entry.id);
    // Edition expiry also fails closed.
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
    if (section.admission?.length) prices++;
    assert.ok(section.sources.facts.checkedAt >= "2026-12-11", id);
  }
  assert.equal(schedules, 32);
  assert.ok(pools >= 140, pools);
  assert.ok(amenityValues >= 230, amenityValues);
  assert.equal(prices, 34);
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
