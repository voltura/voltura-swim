import assert from "node:assert/strict";
import test from "node:test";
import { kraumaAndVokForRefresh } from "../scripts/krauma-vok-pool-hours.mjs";

const [krauma, vok] = kraumaAndVokForRefresh();
const source = ({ url }) => ({ url, checkedAt: "2026-12-11T12:00:00Z" });
const blocks = (...lines) => lines.map(line => "<p>" + line + "</p>").join("");
const kraumaHtml = blocks(
  "Krauma náttúrulaugar", "Mánudaga til sunnudaga kl. 12:00 - 20:00",
  "Mánudaga til fimmtudaga kl. 12:00 - 15:00 HÁTÍÐARDAGAR",
  "Aðfangadagur", "Opið frá kl. 12:00 til 16:00", "Jóladagur", "Lokað",
  "Gamlársdagur", "Opið frá kl. 12:00 til 16:00", "Nýársdagur", "Lokað",
);
const vokHtml = blocks(
  "Vök Baths Hours", "September 16th – June 14th :", "Every day from 12:00-22:00",
  "*Guests can stay in the pools until 15 minutes before the closing time of the baths.",
  "Vök Bistro Hours", "December 24th: 11:00-15:00", "December 24th: 10:00 – 15:00",
);
const faq = blocks("When is the last slot to enter? The last entrance is 45 minutes before closing. Guests must leave the pools 15 minutes before closing.");

test("Krauma publishes its bath timetable and scoped holiday closures with no inferred gate", () => {
  const { hours, exceptions } = krauma.parse(kraumaHtml, source(krauma));
  assert.equal(hours[0].facilityOnly, true);
  assert.deepEqual(hours[0].week[0], [{ start: 720, end: 1200 }]);
  assert.ok(hours[1].week.every(day => day === null));
  assert.deepEqual(exceptions.map(day => day.intervals), [[{ start: 720, end: 960 }], [], [{ start: 720, end: 960 }], []]);
  assert.throws(() => krauma.parse(kraumaHtml.replace("Gamlársdagur", "Annar í jólum"), source(krauma)), /section changed/);
});

test("Vök publishes ordinary water-out and withholds conflicting holidays and timed arrival", () => {
  const { hours, exceptions } = vok.parse(vokHtml, source(vok), vok.slug, faq);
  assert.equal(hours[0].facilityOnly, true);
  assert.deepEqual(hours[0].week[0], [{ start: 720, end: 1305 }]);
  assert.ok(hours[1].week.every(day => day === null));
  assert.equal(exceptions.length, 4);
  assert.ok(exceptions.every(day => day.unconfirmed && !day.intervals));
  assert.throws(() => vok.parse(vokHtml, source(vok), vok.slug, ""), /Missing captured/);
  assert.throws(() => vok.parse(vokHtml.replace("Vök Baths Hours", "Vök Bistro Hours"), source(vok), vok.slug, faq), /Missing Vök/);
});
