import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

const id = "finnhamns-bastu";
const venues = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url)));
const venue = venues.find(item => item.id === id);
const url = "https://finnhamn.se/butik/boka-bastu/";
const stamp = "2026-12-14T02:46:00Z";
const form = '<form class="cart"><button class="wc-bookings-booking-form-button">Boka nu</button></form>';
const html = `<head><link rel="canonical" href="${url}"></head><body><div id="main-content"><h1>Boka bastu</h1>
   <p>Man kan boka bastun privat genom att boka upp samtliga 15 platser.</p>
   <p>Välj ett datum ovan för att se tillgängliga tider.</p>${form}</div></body>`;
const replay = raw => parseRegistered(venue, raw, raw, "2026-12-14", stamp);

test("Finnhamn shows its exact booking link without inventing hours, a vacant slot or an adult price", () => {
  const facility = replay(html);
  const section = facility.sections[0];
  assert.equal(facility.municipality, "Österåker");
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.booking.map(link => link.url), [url]);
  assert.deepEqual(section.sources.booking, { url, checkedAt: stamp });
  assert.deepEqual(section.hours, []);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.equal(section.admission, undefined);
});

test("Finnhamn requires the exact operator page and suppresses booking if the form disappears", () => {
  assert.throws(() => replay(html.replace(url, "https://finnhamn.se/butik/wrong/")), /Unrecognized facility page/u);
  assert.throws(() => replay(html.replace("Boka bastu", "Boka boende")), /Unrecognized facility page/u);
  const section = replay(html.replace(form, "")).sections[0];
  assert.deepEqual(section.booking, []);
  assert.equal(section.sources.booking, undefined);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours, []);
});
