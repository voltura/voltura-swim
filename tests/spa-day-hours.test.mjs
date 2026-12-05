import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const byId = id => venues.find(venue => venue.id === id);
const stamp = "2026-12-05T05:10:00.000Z";

test("Lundsbrunn uses spa hours and dated closures, keeping visits by reservation", () => {
  const venue = byId("lundsbrunn-nova-spa");
  const faq = `<p>Måndag 06.30–09.30</p><p class="questions-text">Måndag stängt<br>
    Tisdag 12-19<br>Onsdag 10-19<br>Torsdag 10-19<br>Fredag 10-19<br>Lördag 10-19<br>Söndag 10-16</p>
    <p class="questions-text">21–29 december<br>Hela anläggningen är stängd.<br>
    Observera att spaet är stängt den 30 december.<br>4–6 januari<br>Hela anläggningen är stängd.</p>`;
  const [section] = parseRegistered(venue, faq, "<body>Nova Spa</body>", "2026-12-05", stamp).sections;
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week[0], []);
  assert.deepEqual(section.hours[0].week[1], [{ start: 720, end: 1140 }]);
  assert.deepEqual(section.exceptions.map(({ from, to, intervals }) => [from, to, intervals]), [
    ["2026-12-21", "2026-12-29", []], ["2026-12-30", "2026-12-30", []], ["2027-01-04", "2027-01-06", []],
  ]);
  assert.deepEqual(parseRegistered(venue, faq, undefined, "2027-01-07", stamp).sections[0].exceptions, []);
});

test("Voco separates spa hours from the restaurant and reflects shorter hours on Christmas Eve", () => {
  const venue = byId("voco-stockholm-kista-spa");
  const page = `<main><strong>Mon–Thu: 15:00–22:00 | Fri–Sun: 09:00–22:00</strong>
    <p>21 December – 3 January: 09:00–22:00<br>24 December: 09:00–15:00</p></main>
    <p>24 December: 17:00–21:00</p>`;
  const [section] = parseRegistered(venue, page, undefined, "2026-12-05", stamp).sections;
  assert.deepEqual(section.hours[0].week[0], [{ start: 900, end: 1320 }]);
  assert.deepEqual(section.hours[0].week[4], [{ start: 540, end: 1320 }]);
  assert.deepEqual(section.exceptions.find(override => override.from === "2026-12-24")?.intervals,
    [{ start: 540, end: 900 }]);
  assert.throws(() => parseRegistered(venue, "<p>Other hotel hours</p>", undefined, "2026-12-05", stamp),
    /Missing published spa opening hours/u);
});
