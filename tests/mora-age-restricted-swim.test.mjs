import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === "mora-simhall");
const date = "2026-12-13";
const ordinary = "<main>" +
  ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"].map(day =>
    "<p>Öppettider " + day + ":" + (day === "söndag" ? "Stängt" : "11.00-20.30") + "</p>").join("") +
  "<p>Beskrivning torsdag:Vuxenbad 18.30-20.30, åldersgräns 16 år</p></main>";
const special = '<main><div class="sv-decoration-content"><a href="/mora">Hitta till Mora simhall</a><table><thead><tr><th>Dag</th><th>Datum</th><th>Öppet</th><th>Not</th></tr></thead><tbody>'
  + "<tr><td>Söndag</td><td>13 december</td><td>10.00-15.00</td><td>Simhallen firar 50 år!</td></tr>"
  + "<tr><td>Torsdag</td><td>24 december</td><td>11.00-20.30</td><td>Vuxenbad 18.30-20.30, åldersgräns 16 år</td></tr></tbody></table></div></main>";

test("Mora applies 16+ only inside the stated interval, including dated reopening exceptions", () => {
  const section = parseRegistered(venue, ordinary, undefined, date, date + "T12:00:00Z", special).sections[0];
  const dates = (label, d) => section.exceptions.find(row => row.label === label && row.from === d)?.intervals;
  const water = section.hours.find(g => g.kind === "swim").week[3];
  assert.deepEqual(water, [{ start: 660, end: 1110 },
    { start: 1110, end: 1230, note: "Vuxenbad 18.30-20.30, åldersgräns 16 år", restricted: true }]);
  assert.deepEqual(dates("Simhall", "2026-12-24"), water);
  assert.deepEqual(dates("Insläpp", "2026-12-24"), [{ start: 660, end: 1200 }]);
  assert.deepEqual(dates("Simhall", date), [{ start: 600, end: 900, note: "Simhallen firar 50 år!" }]);
  assert.deepEqual(dates("Insläpp", date), [{ start: 600, end: 870 }]);
});

