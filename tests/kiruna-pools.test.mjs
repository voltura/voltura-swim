import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
function parse(id, opening, facts = opening, previous) {
  const venue = registry.find(candidate => candidate.id === id);
  return parseRegistered(venue, opening, facts, "2026-12-03", "2026-12-03T11:00:00Z", undefined, previous).sections[0];
}

test("Kiruna village tables distinguish restricted swimming from the continuous admission window", () => {
  const timetable = (heading, activity) => `<main><h2>${heading}</h2><table>
    <tr><td>Måndag</td><td>16.00-20.00</td><td>${activity}</td></tr></table><p>Kassan stänger 30 min innan</p></main>`;
  const adults = parse("svappavaara-simhall", timetable("Öppettider för Simhallen i Svappavaara", "Vuxensim 18.45.20.00"));
  assert.deepEqual(adults.hours[0].week[0], [{ start: 960, end: 1125 }, { start: 1125, end: 1200, restricted: true, note: "Vuxensim" }]);
  assert.deepEqual(adults.hours[1].week[0], [{ start: 960, end: 1170 }]);
  const activity = "16.00-18.15 Bad för alla<br>Barn under 10 år ska ha medföljande vuxen<br>18.15-19.30 Motionssimning<br>Från 16 år";
  const lanes = parse("vittangi-simhall", timetable("Öppettider Vittangi simhall", activity));
  assert.deepEqual(lanes.hours[0].week[0], [{ start: 960, end: 1095 }, { start: 1095, end: 1170, restricted: true, note: "Motionssimning från 16 år" }]);
  assert.deepEqual(lanes.hours[1].week[0], [{ start: 960, end: 1170 }]);
  const expired = parse("karesuando-simhall", "<main><h3>Öppettider 2025-2026</h3><ul><li>Måndag 16.30-20.30</li></ul></main>");
  assert.equal(expired.hours[0].validTo, "2026-06-30");
  assert.deepEqual(expired.hours[0].week, Array(7).fill(null));
});

test("Hakkas refreshes its inventory while retaining the separately published closure", () => {
  const opening = '<main><div class="sv-text-portlet"><h2 id="h-Hakkassimhall">Hakkas simhall</h2></div><div class="sv-text-portlet"><p>Stängt tillsvidare.</p></div></main>';
  const facts = "<main><h1>Hakkas simhall</h1><p>Här finns en 16-meters bassäng, mindre vattenrutschkana, solarium, minigym samt bastu.</p></main>";
  const section = parse("hakkas-simhall", opening, facts);
  assert.deepEqual(section.pools, [{ name: "Simbassäng", kind: "lap", length: 16 }]);
  assert.equal(section.amenities.gym.available, true);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.closure.text, "Stängt tillsvidare.");
  assert.deepEqual(parse("hakkas-simhall", opening, "", section).pools, section.pools);
  const revised = parse("hakkas-simhall", opening, facts.replace("16-meters", "17-meters").replace(", minigym samt bastu", ""), section);
  assert.equal(revised.pools[0].length, 17);
  assert.equal(revised.amenities.gym.available, null);
  assert.equal(revised.amenities.sauna.available, null);
});
