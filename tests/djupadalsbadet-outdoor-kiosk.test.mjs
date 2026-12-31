import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "djupadalsbadet-utomhus");
const date = "2026-12-31";
const stamp = date + "T22:17:00Z";
const kiosk = "Omklädningsrum, toaletter, bastu, kiosk med enklare mat, dryck och snacks finns att tillgå.";
const notice = "Vi kommer därför inte att kunna erbjuda någon mat- eller dryckesservering på Relaxen, vilket betyder att baren kommer att hållas helt stängd.";
const body = ({ path = "/bad/utomhusbadet.html", heading = "Utomhusbadet", scoped = kiosk, other = "" } = {}) =>
  '<link rel="canonical" href="' + path + '"><main><h1>' + heading +
  '</h1><p>' + notice + '</p><div class="pagecontent"><p>' + scoped +
  '</p><h2>Säsongen 2026: 6/6 - 23/8</h2><table><caption>Utomhusbadets öppettider</caption>' +
  '<tr><td>Måndag - fredag</td><td>06:30 - 19:30</td></tr><tr><td>Lördag - söndag</td><td>09:00 - 18:00</td></tr>' +
  '</table></div><aside><p>' + other + '</p></aside></main>';
const parse = (options = {}, today = date) => {
  const page = body(options);
  return parseRegistered(venue, page, page, today, stamp).sections[0];
};

test("Djupadalsbadet outdoor kiosk has current scoped proof despite a separate relax-bar closure", () => {
  const section = parse();
  assert.deepEqual(section.amenities.cafe, { available: true, source: { url: venue.url, checkedAt: stamp } });
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.closure.to, "2026-12-31");
  const next = parse({}, "2027-01-01");
  assert.equal(next.closure, undefined);
  assert.ok(next.hours.every(group => group.week.every(day => day === null)));
  assert.equal(next.exceptions.length, 0);
  assert.equal(next.amenities.cafe.available, true);
});

test("Djupadalsbadet kiosk proof cannot move with the navigation, another venue, or deleted article content", () => {
  for (const options of [{ scoped: "", other: kiosk }, { path: "/bad/relax.html" },
    { heading: "Relaxen" }, { scoped: "Kiosken är stängd." }]) {
    assert.equal(parse(options).amenities.cafe?.available, undefined);
  }
});
