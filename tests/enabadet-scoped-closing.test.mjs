import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === "enabadet-rattvik");
const date = "2026-12-13";
const ordinary = '<main><div><h3>Öppettider</h3><p>Kom ihåg att poolen alltid stänger femton minuter innan stängning.</p>'
  + ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => "<p>" + day + (day === "Onsdag" ? " 10:00–20:00" : " 10:00–16:00") + "</p>").join("") + '</div>';
const edition = '<div><h3>Veckoplanering vecka 50</h3><div><p>Startdatum: 2026-12-07</p><p>Slutdatum: 2026-12-13</p>'
  + '<p>Veckans schema:</p><p>Onsdag 10:00–20:00</p><p>18:00 – 20:00 Relaxkväll, åldersgräns från 13 år</p>'
  + '<p>Lördag 10:00–16:00</p><p>Simhallen är abonnerad från 16:00. Poolen stänger 15:30 idag.</p>'
  + '<p>Söndag 10:00–16:00</p><p>Allmänt:</p><p>Poolen stänger 14:30 idag.</p></div>'
  + '<div><p>Uppehåll. Från den 7/10 har vi relaxkvällar mellan 18:00 – 20:00 varje onsdag.</p><p>10:00–12:00 Relaxkväll, åldersgräns från 13 år</p></div></div></main>';
const run = body => parseRegistered(venue, body, undefined, date, date + "T12:00:00Z").sections[0];
const windows = (section, d) => section.exceptions.find(row => row.from === d && row.label === "Bassäng")?.intervals;

test("Enåbadet separates the dated pool cutoff, access restriction and unrelated footer", () => {
  const section = run(ordinary + edition);
  assert.deepEqual(windows(section, "2026-12-09"), [
    { start: 600, end: 1080 }, { start: 1080, end: 1185, note: "Relaxkväll, 13-årsgräns", restricted: true },
  ]);
  assert.deepEqual(windows(section, "2026-12-12"), [{ start: 600, end: 930 }]);
  assert.deepEqual(windows(section, "2026-12-13"), [{ start: 600, end: 945 }]);
  assert.equal(section.hours[0].week[2].some(x => x.restricted), false);
});

test("Enåbadet rejects conflicting earlier cutoff evidence and missing weekly scope", () => {
  assert.throws(() => run(ordinary + edition.replace("15:30 idag.", "16:30 idag.")), /Conflicting Enåbadet pool closing time/u);
  assert.throws(() => run(ordinary + edition.replace("Veckans schema:", "Historik:")), /Missing Enåbadet weekly plan body/u);
});
