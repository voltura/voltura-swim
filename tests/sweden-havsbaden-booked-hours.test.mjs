import test from "node:test";
import assert from "node:assert/strict";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v => v.id === "hotell-havsbaden-grisslehamn");
const date = "2026-12-13";
const stamp = date + "T18:00Z";
const html = "<div><b>Boka Dagspa heldag på Hotell Havsbaden. 09.00 - 00.00</b></div>";
test("Havsbaden reads the exact booked day-spa timetable through midnight without allowing walk-in Planner access", () => {
  const facility = parseRegistered(venue, html, undefined, date, stamp);
  const [section] = facility.sections;
  const [group] = section.hours;
  const now = new Date(stamp);
  assert.equal(section.reservationOnly, true);
  assert.equal(section.sources.hours.url, venue.hoursUrl);
  assert.equal(section.amenities.gym.available, true);
  assert.deepEqual(hoursFor(section, group, date), [{ start: 540, end: 1440, restricted: true, publicBookable: true }]);
  assert.deepEqual(plannedSwimWindows(section, group, now, { date, minute: 1140 }), []);
  assert.equal(availability(facility, now, true, undefined, { date, minute: 1140, localToday: date }).kind, "booking");
  for (const bad of [html.replace("Hotell Havsbaden", "hotellet"), html.replace("09.00 - 00.00", "09.00")])
    assert.throws(() => parseRegistered(venue, bad, undefined, date, stamp));
});
