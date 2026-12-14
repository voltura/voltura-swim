import assert from "node:assert/strict";
import test from "node:test";
import { collectSundstaNjutaSchedule } from "../scripts/registered.mjs";

const hoursUrl = "https://karlstad.se/sundstabadet/oppettider";
const bookingUrl = "https://karlstad.se/sundstabadet/njuta/boka-njuta";
const weekday = [["Mandag", "Måndag"], ["Tisdag", "Tisdag"], ["Onsdag", "Onsdag"], ["Torsdag", "Torsdag"],
  ["Fredag", "Fredag"], ["Lordag", "Lördag"], ["Sondag", "Söndag"]];
const booking = '<main><h2 id="h-BokningsbaratiderNJUTA">Bokningsbara tider NJUTA</h2>' +
  weekday.map(([id, label]) => '<h3 id="h-' + id + '">' + label + "</h3><ul>" +
    "<li>Block 1: 12.00 - 15.30</li><li>Block 2: 16.30 - 20.00</li></ul>").join("") + "</main>";
const holiday = '<main><div class="ks-accordion"><button id="accordion-header-NJUTArelaxavdelning">NJUTA - relaxavdelning</button>' +
  '<div class="sv-decoration-content"><h3 id="h-Avvikandeoppettider-0">Avvikande öppettider</h3>' +
  '<p class="normal">2026-12-24 STÄNGT<br>2026-12-26 09.00-18.00 (2 block)<br>2026-12-31 10.00-15.00</p>' +
  '</div></div></main>';
const trySource = async (label, read) => {
  assert.ok([hoursUrl, bookingUrl].includes(label));
  try { return await read(); } catch { return undefined; }
};
const swimmable = [{ label: "BADA" }];
const section = () => ({ hours: swimmable, schedules: [{ title: "Ordinarie källänk", url: hoursUrl }] });
const today = "2026-12-21", stamp = today + "T06:00:00Z";
const fetch = async address => address === bookingUrl ? booking : holiday;

test("NJUTA verifies a separate relax schedule without turning holiday block spans into available sessions", async () => {
  const clean = section();
  await collectSundstaNjutaSchedule(clean, undefined, today, stamp, fetch, trySource);
  assert.equal(clean.hours, swimmable);
  assert.equal(clean.schedules[0].title, "Ordinarie källänk");
  const extra = clean.schedules[1];
  assert.ok(extra);
  assert.equal(extra.checkedAt, stamp);
  const on = date => extra.windows.filter(window => window.date === date).map(window => [window.start, window.end]);
  assert.deepEqual(on(today), [[720, 930], [990, 1200]]);
  assert.deepEqual(on("2026-12-24"), []);
  assert.deepEqual(on("2026-12-26"), []);
  assert.deepEqual(on("2026-12-31"), [[600, 900]]);

  const outage = { ...section(), closure: { from: "2026-12-31" } };
  await collectSundstaNjutaSchedule(outage, clean, today, today + "T07:00:00Z",
    async address => address === hoursUrl ? holiday.replace("NJUTA - relaxavdelning", "BADA") : booking, trySource);
  assert.equal(outage.schedules[1].checkedAt, stamp);
  assert.ok(outage.schedules[1].windows.every(window => window.date < "2026-12-31"));

  const broken = section();
  await collectSundstaNjutaSchedule(broken, undefined, today, stamp,
    async address => address === hoursUrl ? holiday.replace("2026-12-24", "2026-02-31") : booking, trySource);
  assert.equal(broken.schedules.length, 1);
});
