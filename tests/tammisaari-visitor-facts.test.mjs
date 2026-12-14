import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Tammisaaren uimahalli seed verified 2026-12-12 against the official
// Raseborg hall page (updated 28.11.2026): weekly table, entry -60 rule,
// pool close 20.45/17.45, exception table 2.11.2026-18.6.2027.
const catalogue = JSON.parse(await readFile(
  new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const section = id => catalogue.facilities.find(f => f.id === id).sections[0];

test("Tammisaari swim and entry programmes match the official page", () => {
  const s = section("fi-tammisaaren-uimahalli");
  assert.equal(s.website, "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/");
  const swim = s.hours.find(h => h.kind === "swim");
  const entry = s.hours.find(h => h.kind === "entry");
  assert.deepEqual(swim.week.map(d => d[0]), [
    { start: 360, end: 1245 }, { start: 480, end: 1245 }, { start: 540, end: 1245 },
    { start: 360, end: 1245 }, { start: 480, end: 1245 },
    { start: 660, end: 1065 }, { start: 660, end: 1065 }]);
  assert.deepEqual(entry.week.map(d => d[0].end), [1200, 1200, 1200, 1200, 1200, 1020, 1020]);
  const ex = Object.fromEntries(s.exceptions.map(e => [`${e.from}:${e.kind}`, e.intervals]));
  // Every listed holiday date checked individually: 23.12 Wed opens 09,
  // 31.12 Thu opens 06, 6.1 Wed uses the 11-18 weekend pattern.
  assert.deepEqual(ex["2026-12-23:swim"], [{ start: 540, end: 945 }]);
  assert.deepEqual(ex["2026-12-24:swim"], []);
  assert.deepEqual(ex["2026-12-25:swim"], []);
  assert.deepEqual(ex["2026-12-26:swim"], []);
  assert.deepEqual(ex["2026-12-31:swim"], [{ start: 360, end: 945 }]);
  assert.deepEqual(ex["2027-01-01:swim"], []);
  assert.deepEqual(ex["2027-01-06:swim"], [{ start: 660, end: 1065 }]);
  assert.deepEqual(ex["2027-01-06:entry"], [{ start: 660, end: 1020 }]);
  for (const key of ["sauna", "hotTub", "classes", "accessible"])
    assert.equal(s.amenities[key].available, true, key);
  // Ball-hall gym in the same complex, single ticket at the swim-hall
  // cashier (official Raseborg article); the note keeps that scope explicit
  // instead of claiming the swim ticket includes the gym.
  assert.equal(s.amenities.gym.available, true, "gym");
  assert.match(s.amenities.gym.note, /samassa kompleksissa; kertalippu uimahallin kassalta/u);
  assert.ok(s.admission[0].prices.includes("Aikuinen 6,50 €"));
  assert.equal(s.amenities.relaxArea.available, true, "relaxArea");
  assert.deepEqual(s.amenities.relaxArea.source, {
    url: "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/",
    checkedAt: "2026-12-13T12:00:00.000Z" });
  for (const key of ["babysim", "divingTower", "cafe"])
    assert.equal(s.amenities[key].available, null, key);
});

test("Renamed-venue prices reconciled 2026-12-12, amounts unchanged", () => {
  const lohja = section("fi-lohja-spa").admission[0];
  assert.ok(lohja.prices.includes("Aikuinen 25 €"));
  assert.ok(lohja.terms.some(t => t.includes("pyyhkeen vuokraus 5 €")));
  const bastu = section("fi-oulun-saunalautta-hehku").admission[0];
  assert.ok(bastu.prices.includes("19,90 €/hlö / 1,5 h"));
  assert.ok(bastu.terms.some(t => t.includes("Sarjakortti voimassa 6 kk")));
  assert.ok(bastu.terms.some(t => t.includes("590 €") && t.includes("1,5 h")));
  for (const id of ["fi-satamosaaren-sauna-lappeenranta",
    "fi-satamosaaren-laiturin-sauna-lappeenranta"]) {
    const a = section(id).admission[0];
    assert.ok(a.prices.includes("Yhteisvuorolla saunominen 5 €"), id);
    assert.ok(a.prices.some(p => p.includes("15 €/tunti")), id);
  }
});
