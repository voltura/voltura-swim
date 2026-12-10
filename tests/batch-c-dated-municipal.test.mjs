import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const byId = id => venues.find(venue => venue.id === id);
const stamp = "2026-12-10T05:10:00.000Z";

// These three venues keep their existing parsers: the fixtures below reproduce
// the official pages' published text as checked 2026-12-10 (see ../verdicts.json)
// and prove the parsers still match it. No seed change is proposed for them.

test("Skönviks varmbad keeps its public hours and babybad from the Säter accordions", () => {
  const venue = byId("skonviks-varmbad");
  const opening = `<main><button>Egen vattenträning i varmbadet</button>
    <div class="c-accordion__content"><ul>
    <li>Öppettider: måndag–fredag: kl. 12.00–16.00</li></ul></div></main>`;
  const facts = `<body><button>Babybad</button>
    <div class="c-accordion__content"><ul>
    <li>Tid: lördagar kl. 09.00–10.00</li></ul></div></body>`;
  const [section] = parseRegistered(venue, opening, facts, "2026-12-10", stamp).sections;
  assert.equal(section.reservationOnly, true);
  assert.equal(section.hours[0].label, "Egen vattenträning");
  assert.deepEqual(section.hours[0].week[0], [{ start: 720, end: 960 }]);
  assert.deepEqual(section.hours[0].week[5], []);
  assert.equal(section.hours[1].label, "Babybad");
  assert.deepEqual(section.hours[1].week[5], [{ start: 540, end: 600 }]);
  assert.throws(() => parseRegistered(venue, "<main><p>No timetable here</p></main>", facts, "2026-12-10", stamp),
    /Missing Skönviks varmbad opening times/u);
});

test("Hedens by keeps its term dates and spring closures", () => {
  const venue = byId("bassangen-pa-hedens-by");
  const page = `<main><p>Varje timma är bokad för olika grupper och föreningar.</p>
    <h2>Terminstider:</h2><p>Hösttermin 2026</p>
    <p>Höstterminen startar vecka 34, måndag 17 augusti.</p>
    <p>Under hösten har vi ett stängningstillfälle för extra rengöring, torsdag15 oktober från klockan 14.00 och resten av dagen.</p>
    <p>Vi stänger för jul-och nyårsuppehåll från och med vecka 51, måndag 14 december.</p>
    <p>Vårtermin 2027</p><p>Vårterminen startar 11 januari (måndag vecka 2)</p>
    <p>Stängda dagar under vårterminen är:</p>
    <ul><li>26 mars - 29 mars - Påsk</li><li>1 maj</li>
    <li>6 maj - Kristi Himmelsfärdsdag</li><li>6 juni - Nationaldagen</li></ul>
    <p>Vi stänger för sommaruppehåll från och med vecka 25, måndag 21 juni.</p>
    <a href="https://minasidor.ockero.se/hedensbybassang">Boka bassängen</a></main>`;
  const [section] = parseRegistered(venue, page, undefined, "2026-12-10", stamp).sections;
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.booking, [{ title: "Boka bassängen", url: "https://minasidor.ockero.se/hedensbybassang" }]);
  assert.deepEqual(section.hours[0].week, [null, null, null, null, null, null, null]);
  assert.deepEqual(section.exceptions.map(({ from, to }) => [from, to]), [
    ["2027-03-26", "2027-03-29"], ["2027-05-01", "2027-05-01"],
    ["2027-05-06", "2027-05-06"], ["2027-06-06", "2027-06-06"],
  ]);
  assert.deepEqual(section.notices.map(({ from, to, text }) => [from, to, text]), [
    ["2026-12-14", "2027-01-10", "Stängt för jul- och nyårsuppehåll"],
    ["2027-06-21", undefined, "Stängt för sommaruppehåll"],
  ]);
});

test("Tibro Varmbadhuset keeps its weekday booking window until 18 December 2026", () => {
  const venue = byId("tibro-varmbadhus");
  const page = `<main><h2>Bokning</h2><p>Badhuset kan bokas helgfri måndag till fredag kl. 08.00-20.00
    mellan 14 september och 18 december 2026. Priset är 725 kr/timme och max tio personer
    kan bada samtidigt.</p></main>`;
  const [section] = parseRegistered(venue, page, undefined, "2026-12-10", stamp).sections;
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week, [null, null, null, null, null, null, null]);
  const expected = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14",
    "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
  assert.deepEqual(section.exceptions.map(({ from, to }) => [from, to]),
    expected.map(date => [date, date]));
  const booked = [{ start: 480, end: 1200, restricted: true, note: "Förbokning krävs" }];
  for (const override of section.exceptions) {
    const weekend = ["2026-12-12", "2026-12-13"].includes(override.from);
    assert.deepEqual(override.intervals, weekend ? [] : booked);
  }
});
