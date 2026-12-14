import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const venue = venues.find(v => v.id === "iggesunds-badhus");
const iso = "2026-12-13";
const ordinary = "<main><p>Insläpp stänger 30 minuter före sista badtid.</p>" +
  "<table><caption>Ordinarie öppettider</caption><thead><tr><th>Dag</th><th>Tid</th><th>Typ</th></tr></thead><tbody>" +
  ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => "<tr><td>" + day + "</td><td>10.00–17.00</td><td>Bad</td></tr>").join("") +
  "</tbody></table><div><h2>Avvikande öppettider helgdagar</h2><ul><li>Julafton: stängt</li><li>Juldagen: stängt</li></ul></div></main>";

function parse(edition, prior, today = iso) {
  return parseRegistered(venue, ordinary, undefined, today, today + "T06:00:00Z", edition, prior).sections[0];
}

const wrap = (heading, row) => "<main><section><h2>" + heading + "</h2><h3>Torsdag 24 december</h3>" +
  "<ul><li>" + row + "</li></ul><h3>Fredag 25 december</h3><ul><li>Stängt.</li></ul></section></main>";

test("Iggesund's dated Julöppet overrides the standard closure but not the entry cutoff", () => {
  const holiday = wrap(venue.name, "Julöppet 8.00–10.00");
  const section = parse(holiday);
  const [leisure, laps, entry] = section.hours;
  const hours = (data, group, date = "2026-12-24") => hoursFor(data, group, date);
  assert.deepEqual(hours(section, leisure), [{ start: 480, end: 600 }]);
  assert.deepEqual(hours(section, laps), []);
  assert.deepEqual(hours(section, entry), [{ start: 480, end: 570 }]);
  assert.deepEqual(hours(section, leisure, "2026-12-25"), []);
  assert.deepEqual(hours(parse(undefined, section), leisure), hours(section, leisure));
  assert.deepEqual(hours(parse(wrap("Delsbo badhus", "Julöppet 8.00–10.00")), leisure), []);
  assert.deepEqual(hours(parse(wrap(venue.name, "Julöppet 8.00–10.00 (vattengympa)")), leisure), []);
  assert.deepEqual(hours(parse(holiday), leisure, "2027-12-24"), []);
});
