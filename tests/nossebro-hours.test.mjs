import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

test("Nossebro's indoor holiday closures do not become outdoor closures", () => {
  const opening = `<main><div><h2>Öppettider</h2>
    <p>Avvikande öppettider jul och nyår</p>
    <p>Julafton stängt</p>
    <p>Nyårsdagen stängt</p>
    <p>vecka 36-50 (31 augusti - 13 december)</p>
    <p>Allmänhetens bad inomhus:</p>
    <p>Onsdag kl 13.00-16.00</p>
    </div><p>Sidan uppdaterad: 2026-12-01</p></main>`;
  const parse = id => parseRegistered(venues.find(venue => venue.id === id), opening, undefined,
    "2026-12-03", "2026-12-03T11:00:00Z").sections[0];

  const indoor = parse("nossebrobadet");
  assert.deepEqual(indoor.hours[0].week[2], [{ start: 780, end: 960 }]);
  assert.deepEqual(indoor.exceptions.map(exception => exception.from), ["2026-12-24", "2027-01-01"]);

  const outdoor = parse("nossebrobadet-utebad");
  assert.deepEqual(outdoor.hours, []);
  assert.deepEqual(outdoor.exceptions, []);
  // The outdoor pool carries its own seasonal closure (no hours on the
  // page in December), not the indoor holiday closures above.
  assert.deepEqual(outdoor.closure, { from: "2026-12-03",
    text: "Utomhusbadet är stängt för säsongen",
    url: "https://essunga.se/uppleva--gora/nossebro-bad-och-camping/oppettider.html" });
  assert.equal(outdoor.sources.hours.checkedAt, "2026-12-03T11:00:00Z");
});
