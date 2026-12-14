import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const iso = "2026-12-13";
const names = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const wrap = (index, clocks, note) => "<main><table><caption>Från 17 augusti 2026</caption>" +
  "<tr><th>Dag</th><th>Tid</th><th>Kommentar</th></tr>" +
  names.map((day, i) => "<tr><td>" + day + "</td><td>" + (i === index ? clocks : "10.00–16.00") +
    "</td><td>" + (i === index ? note : "") + "</td></tr>").join("") + "</table></main>";
const parse = (id, html) => parseRegistered(venues.find(v => v.id === id), html, undefined,
  iso, iso + "T06:00:00Z").sections[0];

test("Arbrå's small-pool footnote does not remove Thursday public swim or the 18+ lap session", () => {
  const section = parse("arbra-simhall", wrap(3, "13.00–19.30**<br>19.30–21.00*",
    "*Motionssim från 18 år. **Lilla poolen stängd 14.30–18.40 under vissa veckor."));
  const [leisure, laps] = section.hours;
  assert.deepEqual(hoursFor(section, leisure, "2026-12-17"), [{ start: 780, end: 1170 }]);
  assert.deepEqual(hoursFor(section, laps, "2026-12-17"),
    [{ start: 1170, end: 1260, restricted: true, note: "Motionssim, 18-årsgräns" }]);
});

test("Bollnäs sauna-only opening is still excluded from swimming", () => {
  const section = parse("bollnas-simhall", wrap(0, "08.00–10.00**<br>10.00–18.00", "**Endast bastu"));
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-14"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2026-12-14"), []);
});
