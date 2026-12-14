import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const byId = id => venues.find(venue => venue.id === id);
const stamp = "2026-12-10T05:10:00.000Z";
const read = (id, page) => parseRegistered(byId(id), page, undefined, "2026-12-10", stamp).sections[0];

// Fixture HTML reproduces the official pages' published text as checked 2026-12-10
// (see ../verdicts.json for the source URL and exact wording per venue).
// The CSS selector in each seed entry is "main"; these fixtures keep the hours
// inside <main> exactly as the live pages do. The selector itself still needs
// one raw-HTML confirmation on Lenovo before relying on it (see README).

test("Strömstad FLOW Spa uses the spa's general hours, not the children's hours", () => {
  const page = `<main><h2>Öppettider</h2><h3>FLOW Spa</h3><ol><li>måndag - torsdag 07 - 21</li>
    <li>fredag - lördag 07 - 23</li><li>söndag 07 - 21</li></ol>
    <h3>Öppettider för barn i spa</h3><ol><li>måndag - söndag 09 - 11</li></ol></main>`;
  const section = read("stromstad-flow-spa", page);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week[0], [{ start: 420, end: 1260 }]);
  assert.deepEqual(section.hours[0].week[4], [{ start: 420, end: 1380 }]);
  assert.deepEqual(section.hours[0].week[6], [{ start: 420, end: 1260 }]);
  assert.throws(() => read("stromstad-flow-spa", "<main><p>Other hotel hours</p></main>"),
    /Unrecognized published spa timetable/u);
});

test("Trosa uses independently verified day-spa slots, not store or hotel hours", () => {
  const sectionUrl = "https://www.trosastadshotell.se/spa/dagspapaket/";
  const accessUrl = "https://www.trosastadshotell.se/spa/";
  const page = '<link rel="canonical" href="' + sectionUrl + '"><h1>Dagspapaket</h1>'
    + '<h3>Receptionen</h3><ul><li>31 dec - 1 jan 08:00 - 18:00</li></ul>'
    + '<h3>Spa med butik</h3><ul><li>31 dec - 1 jan STÄNGT</li></ul>'
    + '<div class="wysiwyg-editor"><p><strong>Ordinarie tider/priser:</strong></p>'
    + '<p>Mån – tor kl 10 – 14 eller 14.30 – 19.00, 395 kr<br>Fre kl 10 – 14.30, 395 kr<br>'
    + 'Lör kl 9 – 14.30, 595 kr<br>Sön kl 10 – 14 eller 14 – 18, 495 kr</p>'
    + '<p>SPA har stängt under perioden 21/12-27/12</p></div>';
  const booking = '<link rel="canonical" href="' + accessUrl + '"><div class="wysiwyg-editor">'
    + '<p>Sparelax utan logi förbokas (dagspa) på <a href="mailto:spa@trosastadshotell.se">kontakta oss</a>.</p></div>';
  const replay = (access = booking, opening = page) =>
    parseRegistered(byId("trosa-stadshotell-spa"), opening, undefined, "2026-12-10", stamp, undefined, undefined, access).sections[0];
  const section = replay();
  const pass = (start, end) => ({ start, end, restricted: true, publicBookable: true });
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week[0], [pass(600, 840), pass(870, 1140)]);
  assert.deepEqual(section.hours[0].week[4], [pass(600, 870)]);
  assert.deepEqual(section.hours[0].week[5], [pass(540, 870)]);
  assert.deepEqual(section.hours[0].week[6], [pass(600, 840), pass(840, 1080)]);
  assert.deepEqual(section.exceptions.map(({ from, to, intervals }) => [from, to, intervals]),
    [["2026-12-21", "2026-12-27", []], ["2026-12-31", "2027-01-01", []]]);
  assert.throws(() => replay(booking.replace(accessUrl, sectionUrl)), /Missing independent public day-spa admission/u);
  assert.throws(() => replay(booking.replace("utan logi", "för hotellgäster")), /Missing independent public day-spa admission/u);
  assert.throws(() => replay(booking, page.replace("Ordinarie tider", "Andra tider")), /Unrecognized published spa timetable/u);
});

test("Asia Spa Varberg uses its ordinary spa hours", () => {
  const page = `<main><h2>Asia Spa – Öppettider</h2>
    <p>Ordinarie öppettider Måndag–torsdag kl. 7–21 Fredag kl. 7–22.30
    Lördag kl. 8–22.30 Söndag kl. 8–21</p>
    <p>Med reservation för säsongsavvikelser och helgdagar.</p></main>`;
  const section = read("varbergs-stadshotell-asia-spa", page);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week[0], [{ start: 420, end: 1260 }]);
  assert.deepEqual(section.hours[0].week[4], [{ start: 420, end: 1350 }]);
  assert.deepEqual(section.hours[0].week[5], [{ start: 480, end: 1350 }]);
  assert.deepEqual(section.hours[0].week[6], [{ start: 480, end: 1260 }]);
});

test("Sinnenas Spa Ästad is open daily 08:00–23:00", () => {
  const page = `<main><h2>Sinnenas Spa</h2><p>Öppettider: 08:00–23:00</p></main>`;
  const section = read("astad-vingard-sinnenas-spa", page);
  assert.equal(section.reservationOnly, true);
  for (const day of section.hours[0].week) assert.deepEqual(day, [{ start: 480, end: 1380 }]);
});

test("Vimmerby Stadshotell publishes evening day-spa hours and a Sunday midday slot", () => {
  const cms = contents => '<div class="mb_contentitem_container"><div class="article-dynamic-template-content">' + contents + "</div></div>";
  const page = "<title>Dagspa – Vimmerby Stadshotell Spa</title>" + '<div class="contentSection">' +
    cms("<p><span>VÅRA ÖPPETTIDER</span></p>") +
    cms("<p><strong>MÅNDAG - ONSDAG</strong> 16:30 - 19:30, Pris: 475 kr</p>" +
      "<p><strong>TORSDAG - FREDAG</strong> 16:30 - 19:30, Pris: 740 kr</p>" +
      "<p><strong>LÖRDAG</strong> 16:30 - 19.30, Pris: 845 kr</p>" +
      "<p><strong>SÖNDAG</strong> 12.45 - 15:45, Pris: 740 kr</p>") + "</div>";
  const section = read("vimmerby-stadshotell-spa", page);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week[0], [{ start: 990, end: 1170 }]);
  assert.deepEqual(section.hours[0].week[5], [{ start: 990, end: 1170 }]);
  assert.deepEqual(section.hours[0].week[6], [{ start: 765, end: 945 }]);
});
