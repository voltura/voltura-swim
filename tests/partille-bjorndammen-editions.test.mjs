import assert from "node:assert/strict";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(item => item.id === "bjorndammens-simhall");
const ordinary = "<p>Öppettiderna gäller från och med den 18 januari 2027.</p>";
const day = (entry, swim) => "<h4>" + entry + "</h4><ul><li>Klockan 11.30–12.30 vattengympa</li><li>Klockan " + swim + " allmänt bad</li></ul>";
const html = start => '<main><accordion-block title="Ordinarie öppettider">' + start
  + day("Måndag kassan 11.00–14.30", "12.30–15.30") + "</accordion-block>"
  + '<accordion-block title="Öppettider i Björndammens simhall jullovet."><p>11 december 2026 – 15 januari 2027</p>'
  + day("Måndag 14 december kassan 09.00–14.30", "09.00–15.30") + "</accordion-block></main>";
const parse = (input, prior) => parseRegistered(venue, input, input, "2026-12-13", "2026-12-13T08:54:00Z", undefined, prior).sections[0];
const windows = (section, d) => section.hours.map(group => hoursFor(section, group, d));

test("Partille honors dated public swim and cashier hours before a different ordinary edition", () => {
  const section = parse(html(ordinary));
  assert(section.hours.every(group => group.validFrom === "2027-01-18"));
  assert.deepEqual(windows(section, "2026-12-14"), [[{start:540,end:930}],[{start:540,end:870}]]);
  assert.deepEqual(windows(section, "2027-01-16"), [null,null]);
  assert.deepEqual(windows(section, "2027-01-18"), [[{start:750,end:930}],[{start:660,end:870}]]);
  assert.throws(() => parse(html(""), section), /ordinary timetable start/);
  assert.throws(() => parse(html(ordinary.replace("18 januari", "32 januari"))), /ordinary timetable start/);
  assert.throws(() => parse(html(ordinary + ordinary.replace("18 januari","19 januari"))), /ordinary timetable start/);
});
