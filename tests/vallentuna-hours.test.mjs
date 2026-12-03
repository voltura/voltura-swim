import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { publicHoursFor } from "../src/availability.ts";

const club = venues.find(v => v.id === "sports-club-vallentuna");
const row = cells => '<section class="elementor-top-section"><div class="elementor-container">' +
  cells.map(cell => '<div class="elementor-column">' + cell + '</div>').join("") + '</div></section>';

test("Vallentuna refreshes visitor hours and withholds inconsistent Easter dates", () => {
  const page = guestHours => "<main>" + [
    ["", "må-to", "fre", "lör", "sön"],
    ["Gym", "06-22", "06-21", "08-18", "08-20"],
    ["Simhall Badgäst", guestHours, "07-20", "08-17", "08-17"],
    ["Simhall Gymmedlem", "06-21", "06-20", "08-17", "08-19"],
    ["Obs! Simhallen är stängd för underhåll 1-31 juli varje år"],
    ["", "", "reception& gym", "simhall", "", ""],
    ["Julafton", "Torsdag 24/12 2026", "08.00-13.00", "08.00-12.00"],
    ["Annandag Påsk", "Måndag 28/3 2027", "08.00-20.00", "08.00-19.00"],
  ].map(row).join("") + "</main>";
  const facts = '<main><p>Stora bassängen: 6 banor – 25×12,5 meter – 27°C</p><a href="/schedule.jpg">Schema simhall</a></main>';
  const collect = (html, details = facts, prior) => parseRegistered(club, html, details, "2026-12-03", "2026-12-03T08:00:00Z", undefined, prior).sections[0];
  const s = collect(page("07-20"));
  const at = date => publicHoursFor(s, s.hours[0], date);
  assert.deepEqual(at("2026-12-03"), [{ start: 420, end: 1200 }]);
  assert.deepEqual(at("2026-12-05"), [{ start: 480, end: 1020 }]);
  assert.deepEqual(at("2026-12-24"), [{ start: 480, end: 720 }]);
  assert.deepEqual(at("2027-07-14"), []);
  assert.equal(at("2027-03-28"), null);
  assert.equal(at("2027-03-29"), null);
  assert.equal(s.pools[0].length, 25);
  assert.equal(s.schedules[0].url, "https://sportsclubvallentuna.se/schedule.jpg");
  const regular = collect(page("09-18").replace("1-31 juli varje år", "se separat information"), "", s);
  assert.deepEqual(regular.pools, s.pools);
  assert.deepEqual(publicHoursFor(regular, regular.hours[0], "2027-07-14"), [{ start: 540, end: 1080 }]);
  assert.throws(() => collect(page("07-20").replace("Simhall Badgäst", "Gym")), /guest swimming hours/);
});
