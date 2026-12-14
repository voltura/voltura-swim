import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const venue = venues.find(item => item.id === "njurundahallen");
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const rows = (start, end) => days.map(day =>
  "<h4>" + day + "</h4><ul><li>klockan " + start + "–" + end + " Bad</li></ul>").join("");
const panel = (title, body) => '<section class="sundsvall-main__accordion"><h2><button>' + title +
  '</button></h2><div class="sv-decoration-content">' + body + "</div></section>";
const ordinary = panel("Ordinarie öppettider 24 augusti 2026–11 juni 2027",
  "<h3>Stora bassängen</h3>" + rows("10.00", "20.00") + "<h3>Lilla bassängen</h3>" + rows("12.00", "16.00"));
const holidays = panel("Öppettider skollov",
  "<h3>Bad och relax</h3><h4>23 december</h4><ul><li>klockan 11.00–16.00 Bad</li></ul>");
const closed = panel("Öppettider helgdagar", "<h4>Juldagen</h4><ul><li>Stängt</li></ul>");
const html = "<main><h1>Njurundahallen</h1>" + ordinary + holidays + closed + "</main>";
const read = (page, config = venue) => parseRegistered(config, page, page, "2026-12-14",
  "2026-12-13T23:12:00Z").sections[0];

test("Njurundahallen keeps small-basin hours separate from facility holiday hours", () => {
  const section = read(html);
  const [whole, small] = section.hours;
  assert.equal(whole.label, "Simhall");
  assert.equal(small.poolName, "Lilla bassängen");
  assert.equal(small.poolKind, "teaching");
  assert.equal(small.poolLength, 12);
  assert.deepEqual(hoursFor(section, small, "2026-12-15"), [{ start: 720, end: 960 }]);
  assert.deepEqual(hoursFor(section, whole, "2026-12-23"), [{ start: 660, end: 960 }]);
  assert.equal(hoursFor(section, small, "2026-12-23"), null);
  assert.deepEqual(hoursFor(section, small, "2026-12-25"), []);
  assert.equal(hoursFor(section, small, "2027-06-12"), null);
});

test("incomplete or duplicated small-basin headings do not publish basin hours", () => {
  assert.equal(read(html.replace("<h3>Lilla bassängen</h3>",
    "<h3>Lilla bassängen</h3><h3>Lilla bassängen</h3>")).hours.length, 1);
  assert.equal(read(html, { ...venue, id: "another-sundsvall-pool" }).hours.length, 1);
});
