import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "raa-kallbadhus");
const today = "2026-12-13", mark = today + "T02:25:00Z";
const page = (modified = "2026-11-22", when = "Torsdag 24/12", price = "Avgift för icke medlemmar:") =>
  `<link rel="canonical" href="${venue.url}"><meta property="article:modified_time" content="${modified}T10:00:00Z">` +
  "<main><h1>Välkommen till Råå Kallbadhus</h1><h2>Öppettider på kallbadhuset</h2>" +
  '<div class="wp-block-columns"><div class="wp-block-column"><p>Havsbad från kl. 09<br>' +
  `Bastubyggnad<br>${price}<br>Ungdom och vuxen 100:-<br>Måndag: STÄNGT<br>` +
  'Tisdag-Fredag: 13-20<br>Lördag: 8-16<br>Söndag: 8-20</p></div><div class="wp-block-column">' +
  "<h2>Öppettider vid jul och nyår 🎄</h2><p>" + when + ": 8-14<br>Fredag 25/12: 8-20<br>" +
  "I övrigt gäller ordinarie öppettider.</p></div></div></main>";
const parse = (html, date = today, prior) => parseRegistered(venue, html, undefined, date, mark, undefined, prior).sections[0];

test("Råå publishes only scope-confirmed sauna hours with no invented sea swimming timetable", () => {
  const section = parse(page()), [sauna] = section.hours;
  assert.equal(section.hours.length, 1);
  assert.equal(sauna.label, "Insläpp till bastun");
  assert.equal(sauna.kind, "entry");
  assert.equal(section.pools.length, 0);
  assert.deepEqual(hoursFor(section, sauna, "2026-12-21"), []);
  assert.deepEqual(hoursFor(section, sauna, "2026-12-22"), [{ start: 780, end: 1200 }]);
  assert.deepEqual(hoursFor(section, sauna, "2026-12-24"), [{ start: 480, end: 840 }]);
  assert.deepEqual(hoursFor(section, sauna, "2026-12-25"), [{ start: 480, end: 1200 }]);
});

test("Råå refuses missing nonmember terms, invalid dates and future year reuse", () => {
  assert.throws(() => parse(page(undefined, undefined, "Avgift för medlemmar:")), /visitor scope/iu);
  assert.throws(() => parse(page(undefined, "Söndag 24/12")), /holiday sauna row/iu);
  assert.equal(parse(page(), "2027-12-13").exceptions.length, 0);
  const html = page(), prior = parse(html);
  assert.throws(() => parse(html.replace(/<h2>Öppettider vid jul[^]*?<\/p>/u, ""), today, prior),
    /unverified withdrawal/iu);
});
