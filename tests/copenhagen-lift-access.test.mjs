import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { applyCopenhagenLiftAccess } from "../scripts/copenhagen-lift-access.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const ids = ["dk-frankrigsgade", "dk-valby", "dk-oebro-hallen"];
const find = (data, id) => data.facilities.find(facility => facility.id === id);
const after = "2026-12-11T17:01:00Z";
const old = "2026-12-10T00:00:00Z";

test("Copenhagen lift notes are scoped to exactly three swim sections, with separate sources", () => {
  const copy = structuredClone(seed);
  const changed = [];
  for (const f of copy.facilities) for (const section of f.sections) {
    if (applyCopenhagenLiftAccess(copy.market, f, section, after)) changed.push(section.id);
  }
  assert.deepEqual(changed.sort(), ids.toSorted());
  validateMarketCatalogue(copy.market, copy);
  for (const id of ids) {
    const actual = find(copy, id);
    const expected = structuredClone(find(seed, id));
    const a = actual.sections.find(section => section.id === id);
    const e = expected.sections.find(section => section.id === id);
    const note = a.visit.notes.find(value => value.includes("niveauskift"));
    assert.match(note, /du eller din ledsager skal selv betjene/iu);
    assert.match(note, /livredder om at gøre liften klar/iu);
    if (id === "dk-frankrigsgade") assert.match(note, /loftlift.*25-meterbassinet og undervisningsbassinet/u);
    else assert.match(note, /mobil personlift.*ikke, hvilke bassiner/u);
    assert.doesNotMatch(note, /\bkg\b|grader|transfer|overflytning/iu);
    assert.ok(a.visit.links.some(x => x.url === a.sources.accessibility.url));
    assert.deepEqual(a.visit.links.slice(0, e.visit.links.length), e.visit.links);
    assert.deepEqual(a.visit.notes.slice(0, e.visit.notes.length), e.visit.notes);
    e.visit = a.visit;
    e.sources.accessibility = a.sources.accessibility;
    assert.deepEqual(actual, expected);
  }
  assert.deepEqual(copy.facilities.filter(f => !ids.includes(f.id)), seed.facilities.filter(f => !ids.includes(f.id)));
});

test("Copenhagen lift evidence does not regress dates, other destinations or existing proof", () => {
  const f = structuredClone(find(seed, "dk-oebro-hallen"));
  const [swim, spa] = f.sections;
  const before = structuredClone(swim);
  for (const [market, facility, section, now] of [
    ["se", f, swim, after], ["dk", f, swim, old], ["dk", f, swim, "bad time"],
    ["dk", { ...f, operator: "Other operator" }, swim, after], ["dk", f, spa, after],
    ["dk", f, { ...swim, website: spa.website }, after],
  ]) assert.equal(applyCopenhagenLiftAccess(market, facility, section, now), false);
  assert.deepEqual(swim, before);
  assert.equal(applyCopenhagenLiftAccess("dk", f, swim, after), true);
  assert.equal(applyCopenhagenLiftAccess("dk", f, swim, after), false);
  const proof = { ...swim.sources.accessibility };
  const existingLink = swim.visit.links.find(x => x.url === proof.url);
  existingLink.title = "Existing label";
  swim.sources.accessibility.checkedAt = old;
  assert.equal(applyCopenhagenLiftAccess("dk", f, swim, after), true);
  assert.deepEqual(swim.sources.accessibility, proof);
  assert.equal(swim.visit.notes.length, before.visit.notes.length + 1);
  assert.equal(swim.visit.links.filter(x => x.url === proof.url).length, 1);
  assert.equal(swim.visit.links.find(x => x.url === proof.url).title, "Existing label");
  for (const current of [
    { ...proof, checkedAt: after }, { ...proof, checkedAt: "" },
    { url: before.website, checkedAt: old },
  ]) {
    swim.sources.accessibility = current;
    assert.equal(applyCopenhagenLiftAccess("dk", f, swim, after), false);
    assert.deepEqual(swim.sources.accessibility, current);
  }
});

test("Copenhagen preserves sections whose municipal, indoor or basin identity no longer matches", () => {
  for (const id of ids) {
    const f = structuredClone(find(seed, id));
    const s = f.sections.find(section => section.id === id);
    for (const [facility, section] of [
      [{ ...f, municipalityCode: "147" }, s],
      [f, { ...s, environment: "outdoor" }],
      [f, { ...s, reservationOnly: true }],
      [f, { ...s, pools: [] }],
    ]) {
      const prior = structuredClone(section);
      assert.equal(applyCopenhagenLiftAccess("dk", facility, section, after), false);
      assert.deepEqual(section, prior);
    }
  }
  const frank = structuredClone(find(seed, "dk-frankrigsgade"));
  const [s] = frank.sections;
  for (const row of [
    { ...s, environment: "outdoor", pools: [{ name: "Motionsbassin", kind: "lap", length: 50 }] },
    { ...s, pools: [{ name: "Motionsbassin", kind: "lap", length: 50 }] },
    { ...s, pools: [s.pools[0], { ...s.pools[1], length: 8 }] },
    { ...s, poolCount: 3 },
    { ...s, pools: [...s.pools, { name: "New pool", kind: "leisure", length: 10 }] },
  ]) {
    const prior = structuredClone(row);
    assert.equal(applyCopenhagenLiftAccess("dk", frank, row, after), false);
    assert.deepEqual(row, prior);
  }
  const valby = structuredClone(find(seed, "dk-valby"));
  const [mobile] = valby.sections;
  mobile.pools = [{ name: "Motionsbassin", kind: "lap", length: 50 }];
  assert.equal(applyCopenhagenLiftAccess("dk", valby, mobile, after), true);
  assert.match(mobile.visit.notes.at(-1), /ikke, hvilke bassiner/u);
});

test("Production collector carries municipal lift information even when hours cannot refresh", async () => {
  const snapshot = structuredClone(seed);
  snapshot.facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  delete snapshot.cardThumbnails;
  const options = { now: new Date(after), canStartSource: () => false, report: () => {} };
  const expected = structuredClone(snapshot);
  for (const f of expected.facilities) for (const section of f.sections) {
    applyCopenhagenLiftAccess("dk", f, section, after);
  }
  expected.generatedAt = new Date(after).toISOString();
  const actual = await refreshNordicCatalogue(snapshot, options);
  assert.deepEqual(actual, expected);
  assert.deepEqual(await refreshNordicCatalogue(actual, options), actual);
});
