import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "duveholmshallens-simhall");
const date = "2026-12-13";
const names = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const ordinary = names.map(name => "<li>" + name + " klockan 08.00–16.00</li>").join("");
const fixture = `<main><h1>Simhallen</h1><h2>Ordinarie öppettider i simhallen</h2><ul>${ordinary}</ul>
<p>När kassan stänger har du ytterligare 30 min på dig att träna, bada och basta.</p>
<h2>Julens öppettider i simhallen</h2><ul><li>Julafton stängt</li><li>Annandag jul klockan 08.30–16.00</li></ul>
<p>Senast uppdaterad: 9 december 2026</p></main>`;
test("Katrineholm does not turn published Christmas water hours into cashier hours", () => {
  const x = parseRegistered(venue, fixture, fixture, date, date + "T10:00:00Z").sections[0];
  const rows = day => x.exceptions.filter(row => row.from === day);
  assert.ok(x.hours.find(g => g.kind === "swim").week[0].some(o => o.end === 990));
  assert.deepEqual(rows("2026-12-26").find(r => r.kind === "swim").intervals, [{ start: 510, end: 960 }]);
  assert.equal(rows("2026-12-26").find(r => r.kind === "entry").unconfirmed, true);
  assert.ok(rows("2026-12-24").every(row => row.intervals.length === 0));
});
