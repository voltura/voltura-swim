import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, hoursFor, plannedSwimWindows, timetableHoursFor } from "../src/availability.ts";
import { earthLagoonUrl, fjorubodinHoursUrl, geoSeaHoursUrl, parseEarthLagoonHours, parseFjorubodinHours, parseGeoSeaHours, parseThelamorkPool,
  thelamorkUrl } from "../scripts/north-iceland-pool-hours.mjs";
import { reykjavikAdmissionUrl, reykjavikTariffNotice } from "../scripts/reykjavik-admission.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const checkedAt = "2026-12-11T12:15:00.000Z";
const now = new Date(checkedAt);
const lines = values => values.map(value => "<p>" + value + "</p>").join("");
const table = rows => "<table>" + rows.map(row =>
  "<tr>" + row.map(value => "<td>" + value + "</td>").join("") + "</tr>").join("") + "</table>";

const earth = lines(["Jarðbaðshólar, 660 Mývatn", "Opið daglega: 12:00–22:00",
  "24. desember: 12:00–16:00", "25. desember: 12:00–16:00", "31. desember: 12:00–16:00", "1. janúar: Lokað"]);
const faq = lines(["Jarðbaðshólar, 660 Mývatn", "Walk-ins are welcome as long as we have lockers available.",
  "Guests can enjoy the baths until 21:40 in the wintertime and 22:40 in the summertime. Everyone has to leave the building before closing time.",
  "24 December: 12:00–16:00", "25 December: 12:00–16:00", "31 December: 12:00–16:00", "1 January: Closed"]);
const thelamork = lines(["Sundlaugin á Þelamörk, Jónasarlaug", "Síminn er 460 1780"]) + table([
  ["Vetur 24. ágúst - 5. júní", "", "Sumar 6. júní - 23. ágúst", ""],
  ["Mánudagur - fimmtudagur", "16:00 - 22:30", "Sunnudagar - fimmtudagar", "11:00 - 22:00"],
  ["Föstudagur", "LOKAÐ", "Föstudagar - laugardagar", "11:00 - 18:00"],
  ["Laugardagur", "11:00 - 18:00", "", ""], ["Sunnudagur", "11:00 - 22:30", "", ""],
]);
const posterText = [
  "Christmas and New Year 2026-2027",
  "21 Dec 22 Dec 23 Dec 24 Dec 25 Dec 26 Dec 27 Dec 28 Dec 29 Dec 30 Dec 31 Dec 1 Jan 2 Jan",
  "Geothermal pools and baths Tel: (+354) Mon Tue Wed Thu Fri Sat Sun Mon Tue Wed Thu Fri Sat",
  "Geothermal pool - Sundlaugin Þelamörk 460 1780",
  "16:00-22:30 16:00-22:30 16:00-22.30 10:00-12:00 Closed 11:00-18:00 11:00-18:00 16:00-22.30 16:00-22.30 16:00-22.30 10:00-12:00 Closed 11:00-18:00",
  "Geothermal pool - Sundlaugin Hrafnagili",
].join(" ");
const seed = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));

test("GeoSea shows only the reconciled winter water hours and leaves entry unknown", () => {
  const icelandic = lines(["desember - 28. febrúar", "16:00 - 22:00 (mán-fimmt)", "10:00 - 22:00 (föst-sun)",
    "Gestir geta notið baðanna til 21:45"]);
  const english = lines(["December 1st - February 28th", "16:00 - 22:00 (Monday - Thursday)",
    "12:00 - 22:00 (Friday - Sunday)", "Gests are able to enjoy the baths", "until 21:45"]);
  const source = { url: geoSeaHoursUrl, checkedAt };
  const section = { ...parseGeoSeaHours(icelandic, english, source), holidays: [] };
  const [swim] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), [{ start: 960, end: 1305 }]);
  assert.equal(hoursFor(section, swim, "2026-12-12"), null);
  assert.equal(hoursFor(section, swim, "2026-12-24"), null);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-14", minute: 1020 }), []);
  assert.throws(() => parseGeoSeaHours(icelandic, english.replace("21:45", "21:30"), source), /Missing captured/u);
});

test("Fjöruböðin displays the ordinary programme without a timed public Planner promise", () => {
  const html = lines(["Open daily from 9:00 - 20:00",
    "The beach baths are open during regular hours, and if you wish to visit outside of those times, a pre-booking is required along with key access arranged in advance."]);
  const terms = lines(["Visitors are expected to pay for the visit in advance on the website fjorubodin.is. The payment is valid for one day and for the whole day."]);
  const source = { url: fjorubodinHoursUrl, checkedAt };
  const section = { ...parseFjorubodinHours(html, terms, source), holidays: [] };
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-12"), [{ start: 540, end: 1200 }]);
  assert.deepEqual(plannedSwimWindows(section, section.hours[0], now, { date: "2026-12-12", minute: 660 }), []);
  assert.equal(hoursFor(section, section.hours[0], "2026-12-25"), null);
  assert.throws(() => parseFjorubodinHours(html, "", source), /advance-payment section changed/u);
});

test("Earth Lagoon keeps the water timetable visible without a walk-in Planner match", () => {
  const facility = structuredClone(seed.facilities.find(f => f.id === "is-myvatn-nature-baths"));
  const [section] = facility.sections;
  const source = { url: earthLagoonUrl, checkedAt };
  Object.assign(section, parseEarthLagoonHours(earth, faq, source));
  section.sources.hours = source;
  const [swim] = section.hours;
  const date = "2026-12-11";
  assert.deepEqual(timetableHoursFor(section, swim, date), [{ start: 720, end: 1300 }]);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date, minute: 750, duration: 30 }), []);
  assert.deepEqual(availability(facility, now, true, [section], { date, minute: 750 }),
    { kind: "unconfirmed", today: [{ start: 720, end: 1300 }] });
  assert.equal(hoursFor(section, swim, "2026-12-24"), null);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
  assert.throws(() => parseEarthLagoonHours(earth, faq.replace("25 December: 12:00–16:00", "25 December: Closed"), source),
    /Conflicting Earth Lagoon holiday hours/u);
});

test("Þelamörk applies the named 2026 holiday row without rolling it forward", () => {
  const source = { url: thelamorkUrl, checkedAt };
  const { hours, exceptions } = parseThelamorkPool(thelamork, source, posterText);
  const section = { exceptions, holidays: [] };
  assert.deepEqual(hoursFor(section, hours[0], "2026-12-24"), [{ start: 600, end: 720 }]);
  assert.deepEqual(hoursFor(section, hours[0], "2026-12-27"), [{ start: 660, end: 1080 }]);
  assert.deepEqual(hoursFor(section, hours[0], "2027-01-01"), []);
  assert.equal(hoursFor(section, hours[0], "2027-12-24"), null);
  assert.throws(() => parseThelamorkPool(thelamork, source, posterText.replace("2026-2027", "2025-2026")), /timetable header/u);
});

test("failed Iceland source refresh preserves the earlier hours and tariffs", async () => {
  const ids = ["is-myvatn-nature-baths", "is-thelamork", "is-dalslaug", "is-laugar-spa"];
  const snapshot = { ...seed, facilities: seed.facilities.filter(f => ids.includes(f.id)) };
  const output = await refreshNordicCatalogue(snapshot, { now, reviewedSeed: snapshot, report: () => {},
    fetchImpl: async () => new Response("Not found", { status: 404 }), download: async () => "" });
  assert.deepEqual(output.facilities, snapshot.facilities);
});

test("Reykjavík fee refresh updates only a matching municipal pool from two agreeing sources", async () => {
  const ids = ["is-dalslaug", "is-laugar-spa"];
  const snapshot = { ...seed, facilities: seed.facilities.filter(f => ids.includes(f.id)) };
  const fees = lines(["Gjaldskrá sundlauga", "Gjaldskrá var samþykkt í borgarstjórn 1. desember 2026 og tók gildi þann 8. desember 2026."]) + table([
    ["Stakt gjald", "Verð kr."], ["Fullorðnir", "2.100"],
    ["Börn 0-9 ára í fylgd með fylgdarmanni", "0"], ["Börn 10-17 ára", "400"],
  ]);
  const notice = lines(["Stakt gjald hækkar úr 1.500 kr. í 2.100 kr. Breytingarnar taka gildi 8. desember."]);
  const output = await refreshNordicCatalogue(snapshot, { now, reviewedSeed: snapshot, report: () => {},
    download: async url => url === reykjavikAdmissionUrl ? fees : url === reykjavikTariffNotice ? notice : "" });
  assert.equal(output.facilities[0].sections[0].admission[0].checkedAt, checkedAt);
  assert.equal(output.facilities[0].sections[0].admission[0].prices[0], "Fullorðnir 2.100 ISK");
  assert.deepEqual(output.facilities[1], snapshot.facilities[1]);
});

test("hotel spa price corrections retire only the superseded claim", async () => {
  const cases = [
    ["is-reykjavik-edition-spa", "Day visitors yes: non-residents 10,000 ISK/day, residents 4,350 ISK, free with a 30+ min treatment. Age 18+.",
      "Spa access is 4,350 ISK for hotel guests"],
    ["is-natura-spa", "Admission 6,900 ISK, hotel guests 3,800 ISK; last admission 30 minutes before closing.",
      "Íslandshótel and the booking service list different adult prices."],
  ];
  const reviewedSeed = { ...seed, facilities: seed.facilities.filter(facility => cases.some(([id]) => id === facility.id)) };
  const snapshot = structuredClone(reviewedSeed);
  for (const [id, obsolete] of cases) {
    const [section] = snapshot.facilities.find(facility => facility.id === id).sections;
    section.sources.visit.checkedAt = "2026-12-10T00:00:00Z";
    section.visit.notes = [obsolete, "Other source-backed spa detail"];
  }
  const output = await refreshNordicCatalogue(snapshot, { now: new Date("2026-12-11T11:00:00Z"), reviewedSeed, report: () => {} });
  for (const [id, obsolete, corrected] of cases) {
    const [section] = output.facilities.find(facility => facility.id === id).sections;
    assert.ok(section.visit.notes.some(note => note.startsWith(corrected)));
    assert.ok(section.visit.notes.includes("Other source-backed spa detail"));
    assert.ok(!section.visit.notes.includes(obsolete));
  }
});
