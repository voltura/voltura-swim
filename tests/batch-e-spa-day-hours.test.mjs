import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier);
  },
});

const { hoursFor } = await import("../src/availability.ts");

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = id => registry.find(entry => entry.id === id);
const stamp = "2026-12-10T10:00:00Z";
// Fixture pages mirror the live operator pages checked 2026-12-10:
// every hours line is its own line inside <main>, as the parsers read it.
const page = (canonical, h1, body) => "<!doctype html><html><head>" +
  `<link rel="canonical" href="${canonical}">` +
  `</head><body><main><h1>${h1}</h1>\n${body}\n</main></body></html>`;
const parse = (id, opening, facts, today = "2026-12-10") =>
  parseRegistered(venue(id), opening, facts ?? opening, today, stamp).sections[0];
const swim = section => section.hours.find(group => group.kind === "swim");

test("Grand Hôtel keeps booked Nordic day spa but never publishes treatment hours as swimming", () => {
  const opening = page("https://grandhotel.se/spa-fitness/dagspa", "Dagspa",
    "<h2>SPAENTRÉ: NORDISKA BADET DE LUXE</h2><p>Avsätt minst två timmar</p>" +
    "<h2>Spabehandling</h2><p>Måndag-söndag: 09.00-21.00</p>");
  const section = parse("grand-hotel-nordic-spa", opening);
  assert.deepEqual(section.hours, []);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.equal(section.reservationOnly, true);
  assert.ok(section.booking.length > 0);
  assert.throws(() => parse("grand-hotel-nordic-spa", opening.replace("SPAENTRÉ: NORDISKA BADET DE LUXE", "Spabehandling")),
    /Unrecognized public admission page/u);
});

test("Upper House Spa wires the spa hours and keeps treatment and gym hours separate", () => {
  const opening = page("https://upperhouse.se/spa/oppettider/", "Våra öppettider",
    '<div class="text-column"><h2>Öppettider behandling</h2><p>Måndag-torsdag: 11.00–18.00</p></div>' +
    '<div class="text-column"><h2>Öppettider Upper House Gym</h2><p>Måndag-torsdag: 07.30–21.00</p></div>' +
    '<div class="text-column"><h2>Öppettider Spa</h2><p>Måndag-torsdag: 08.00 – 20.00</p><p>Fredag: 08.00 – 21.00</p>' +
    '<p>Lördag: 09.00 – 22.00</p><p>Söndag: 09.00 – 21.00</p></div>');
  assert.throws(() => parse("upper-house-spa", opening.replace("Öppettider Spa", "Öppettider aktiviteter")),
    /Unrecognized published spa timetable/u);
  assert.throws(() => parse("upper-house-spa", opening.replace("Våra öppettider", "Frukost")),
    /Unrecognized facility page/u);
  const section = parse("upper-house-spa", opening);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 480, end: 1200 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-18"), [{ start: 480, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 540, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-20"), [{ start: 540, end: 1260 }]);
});

test("Arken Art Garden Spa wires the outdoor terrace pool hours, not the general spa hours", () => {
  const opening = page("https://arkenhotel.com/erbjudanden/njuta-halvdag/", "Njuta halvdag",
    "Ordinarie öppettider är alla dagar kl. 9–22\n" +
    "Uteterrassen med varma källorna:\n" +
    "Måndag–torsdag kl. 9–13 och 15–22\nFredag kl. 9–12 och 14–22\nLördag–söndag kl. 9–22");
  const section = parse("arken-art-garden-spa", opening);
  // Tuesday: the terrace (and its pools) is closed 13.00–15.00.
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-15"),
    [{ start: 540, end: 780 }, { start: 900, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-18"),
    [{ start: 540, end: 720 }, { start: 840, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 540, end: 1320 }]);
});

test("Kalk Spa by Face Fairy wires the official contact-page hours", () => {
  const opening = page("https://www.kalkbyfacefairy.se/kontakt", "Kontakt",
    "Öppettider\nMåndag, 10:00–18:00, Tisdag, 10:00–18:00, Onsdag, 10:00–18:00, " +
    "Torsdag, 10:00–20:00, Fredag, 10:00–20:00, Lördag, 10:00–20:00, Söndag, 10:00–20:00");
  const section = parse("kalk-spa-face-fairy", opening);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 600, end: 1200 }]);
  // Sunday is 10.00–20.00 on the official page, not 10.00–18.00 as an aggregator claims.
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-20"), [{ start: 600, end: 1200 }]);
});

test("Pachanga Pool Club at Jacy'z wires the daily 08.45–22.30 opening hours", () => {
  const opening = page("https://jacyzhotel.com/pachanga/", "Pachanga Pool Club",
    "BOKA DAGSPA\nSTAY THE DAY\nÖppettider:\n08:45 – 22:30");
  const section = parse("jacyz-pachanga-pool-club", opening);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 525, end: 1350 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-20"), [{ start: 525, end: 1350 }]);
});

test("Selma City Spa wires weekday rules and closes on Julafton", () => {
  const opening = page("https://stockholm.selmacityspa.se/dagspa", "Dagspa",
    "Öppettider\n1. mån - tors 09 - 21\n2. fre - lör 09 - 22\n3. sön 08 - 21\n1. Julafton Stängt");
  const section = parse("selma-city-spa-stockholm", opening);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 540, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 540, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-20"), [{ start: 480, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-24"), []);
});

test("Sankt Jörgen uses its pool club card and statutory holiday hours, not booking or gym", () => {
  const opening = page("https://www.sanktjorgenpark.se/om-oss/oppettider", "Öppettider",
    "<div><h3>Bokning</h3><p>Mån-fre: 8.00-18.00</p></div>" +
    "<div><h3>Spa &amp; Pool Club</h3><p>Mån-tors: 06.30 - 21.00<br>Fre: 06.30 - 23.00<br>Lör: 07.00 - 23.00<br>" +
    "Sön och röda dagar: 07.00 - 21.00</p><p>Spa är stängt för kvartalsstäd följande datum: 23 februari, 4 maj, 5 oktober och 7 december</p></div>" +
    "<div><h3>Sports &amp; Health Club</h3><p>Mån - Tor: 05.00 - 21.00<br>Jul & nyår<br>24 dec 06.00-14.00<br>1 jan 08.00-21.00</p></div>");
  const section = parse("sankt-jorgen-park-spa", opening);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 390, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-18"), [{ start: 390, end: 1380 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 420, end: 1380 }]);
  for (const date of ["2026-12-20", "2026-12-25", "2026-12-26", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, swim(section), date), [{ start: 420, end: 1260 }]);
  }
  assert.equal(section.exceptions.some(x => ["2026-12-24", "2026-12-31", "2027-02-23"].includes(x.from)), false);
  assert.throws(() => parse("sankt-jorgen-park-spa", opening.replace("Fre: 06.30 - 23.00<br>", "")), /unique Sankt Jörgen/u);
});

test("Skönhetsfabriken The Treat Spa wires the spa-page hours", () => {
  const opening = page("https://skonhetsfabriken.se/spa", "Spa i Göteborg",
    "The Treat Spa\nMåndag-Torsdag 295 kr/person\nFredag-Söndag 395 kr/person\n" +
    "Öppettider\n1. måndag - onsdag 08:00 - 19:00\n2. torsdag - fredag 08:00 - 21:00\n" +
    "3. lördag 09:00 - 21:00\n4. söndag 10:00 - 16:00");
  const section = parse("skonhetsfabriken-the-treat", opening);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-14"), [{ start: 480, end: 1140 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-18"), [{ start: 480, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-19"), [{ start: 540, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim(section), "2026-12-20"), [{ start: 600, end: 960 }]);
});

test("Oasen links the Bassängschema PDF when the link reads 'Se vårt bassängschema'", () => {
  const membership = page("https://www.oasenbadmotion.com/medlemskap", "Medlemskap",
    "Oasen Bad & Motion\nGjörwellsgatan 34, 112 60 Stockholm\n" +
    "Motionssimning ingår enligt bassängschema.");
  const facts = page("https://www.oasenbadmotion.com/utbud/pool", "Pool",
    "Oasen Bad & Motion\nGjörwellsgatan 34\nStorlek: 16.5m x 11m\nTemperatur: 27-29 grader");
  const schedule = "<!doctype html><html><head></head><body><main>" +
    '<a href="/uploads/AvGgBJEr/BASSNGSCHEMAV34.pdf">Se vårt bassängschema</a>' +
    "</main></body></html>";
  const section = parseRegistered(venue("oasen-bad-motion-kungsholmen"),
    membership, facts, "2026-12-10", stamp, undefined, undefined, schedule).sections[0];
  assert.deepEqual(section.schedules, [{ title: "Bassängschema (PDF)",
    url: "https://www.oasenbadmotion.com/uploads/AvGgBJEr/BASSNGSCHEMAV34.pdf" }]);
});
