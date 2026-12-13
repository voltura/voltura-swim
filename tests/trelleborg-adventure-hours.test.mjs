import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === "trelleborgs-badhus");
const date = "2026-12-13";
const accordion = (heading, ...rows) => '<button class="c-accordion__button"><span class="c-accordion__button-column">' + heading +
  '</span></button><div class="c-accordion__content"><ul>' + rows.map(row => "<li>" + row + "</li>").join("") + "</ul></div>";
const html = '<main><section class="c-card"><h2>Ordinarie öppettider. Kassan stänger en timme innan tillgången till bassängerna avslutas.</h2>' +
  accordion("Måndag, stängt") + accordion("Tisdag, stängt") +
  accordion("Onsdag, öppet klockan 10-20 (vuxenkväll efter klockan 17)",
    "Äventyrsbadet klockan 12-17 (efter klockan 17 endast för vuxna från 18 år)", "Vuxenkväll efter klockan 17") +
  accordion("Torsdag, öppet klockan 12-19", "Äventyrsbadet klockan 12-19") +
  accordion("Fredag, öppet klockan 12-19", "Äventyrsbadet klockan 12-19 (efter klockan 17 familjekväll, endast barn och ungdomar i vuxens sällskap. En vuxen på tre barn/ungdomar gäller)",
    "Familjekväll efter klockan 17") + accordion("Lördag, stängt") + accordion("Söndag, stängt") + '</section><aside class="c-notice__message">Badhuset håller stängt den 30 december 2026</aside></main>';
const parse = body => parseRegistered(venue, body, undefined, date, date + "T12:00:00Z").sections[0];

test("Trelleborg keeps adventure swimming, admission and age-specific access separate", () => {
  const section = parse(html), adventure = section.hours.find(h => h.label === "Äventyrsbad");
  assert.deepEqual(adventure.week[2], [{ start: 720, end: 1020 },
    { start: 1020, end: 1200, restricted: true, note: "Vuxenkväll från 18 år" }]);
  assert.deepEqual(adventure.week[3], [{ start: 720, end: 1140 }]);
  assert.deepEqual(adventure.week[4], [{ start: 720, end: 1020 },
    { start: 1020, end: 1140, note: "Familjekväll. Barn och ungdomar måste ha en vuxen med sig, högst tre per vuxen." }]);
  assert.deepEqual(section.hours.find(h => h.kind === "entry").week[2], [{ start: 600, end: 1140 }]);
  assert.deepEqual(section.exceptions.find(x => x.label === "Äventyrsbad" && x.from === "2026-12-30")?.intervals, []);
});

test("Trelleborg rejects conflicting adults-only clocks and does not infer a family restriction from a sibling label", () => {
  assert.throws(() => parse(html.replace("Vuxenkväll efter klockan 17</li>", "Vuxenkväll efter klockan 18</li>")), /conflicting Trelleborg adults-only/u);
  const family = parse(html.replace("En vuxen på tre barn/ungdomar gäller", "Se villkor för familjekväll")).hours.find(h => h.label === "Äventyrsbad");
  assert.deepEqual(family.week[4], [{ start: 720, end: 1140 }]);
});

