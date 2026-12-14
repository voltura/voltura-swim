import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { availability, hoursFor } from "../src/availability.ts";

const v = venues.find(v => v.id === "farjestaden-hotel-skansen-spa");
const stamp = "2026-12-13T05:30:00Z";
const panel = (id, question, answer) => `<div class="accordion-item"><h2><button class="accordion-trigger" aria-controls="faq${id}" id="q${id}">${question}</button></h2>` +
  `<div class="accordion-panel" id="faq${id}" role="region" aria-labelledby="q${id}" hidden><div itemprop="text"><p>${answer}</p></div></div></div>`;
const admission = `<link rel="canonical" href="${v.url}"><div class="faq-content">` +
  panel(1, "Vad är dagspa?", "Här kan du njuta av avkoppling utan att behöva boka övernattning.") +
  panel(2, "Behöver jag boka dagspa i förväg, eller kan jag komma spontant?", "Vi rekommenderar att du bokar ditt dagspabesök i förväg för att säkerställa att det finns plats.") +
  panel(3, "Vilka tider är dagspaet öppet?", `<a href="${v.hoursUrl}">Aktuella öppettider</a>`) + "</div>";
const timetable = `<link rel="canonical" href="${v.hoursUrl}"><meta property="article:modified_time" content="2026-12-03T13:19:48+00:00"><div class="text">` +
  "<h2>Öppettider relaxavdelning Hotel Skansen Öland</h2>" +
  "<p><strong>Öppettider för relax</strong><br>Söndag – tisdag: 09.00 – 20.00<br>Onsdag – lördag: 09.00 – 22.00</p>" +
  "<p><span><strong>Avvikande öppettider jul &amp; nyår</strong></span><br>V. 52<br>Relaxen öppen alla dagar 09.00 – 22.00<br>Behandlingar alla dagar 09.00 – 19.00<br>Julafton STÄNGT</p>" +
  "<p>V. 53<br>Relaxen öppen alla dagar 09.00 – 22.00<br>Behandlingar alla dagar 09.00 – 19.00<br>Nyårsafton relaxen öppen 09.00 – 20.00<br>Nyårsafton behandlingar 09.00 – 17.00</p>" +
  "<p>V. 1<br>Relaxen öppen alla dagar 09.00 – 22.00<br>Behandlingar alla dagar 09.00 – 19.00</p>" +
  "<p>För boende gäster öppnar relaxavdelningen kl. 08.00 varje dag.</p></div>";
const read = (opening, date, prove = admission, prior) => parseRegistered(v, opening, undefined, date, stamp, undefined, prior, prove).sections[0];

test("Skansen Öland uses day-spa clocks and exact holidays without guaranteeing walk-in entry", () => {
  const s = read(timetable, "2026-12-13");
  assert.equal(s.reservationOnly, undefined);
  const [swim, entry] = s.hours;
  assert.equal(entry.kind, "entry");
  assert.deepEqual(entry.week, Array(7).fill(null));
  assert.deepEqual(swim.week[0], [{ start: 540, end: 1200 }]);
  assert.deepEqual(swim.week[4], [{ start: 540, end: 1320 }]);
  assert.equal(s.exceptions.length, 21);
  assert.deepEqual(hoursFor(s, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(s, swim, "2026-12-31"), [{ start: 540, end: 1200 }]);
  assert.deepEqual(hoursFor(s, swim, "2027-01-03"), [{ start: 540, end: 1320 }]);
  const status = availability({ sections: [s] }, new Date(stamp), true);
  assert.notEqual(status.kind, "open");
  assert.notEqual(status.kind, "booking");
  assert.deepEqual(status.today, [{ start: 540, end: 1200 }]);
  const after = read(timetable, "2027-01-11");
  assert.deepEqual(after.exceptions, []);
  assert.deepEqual(hoursFor(after, after.hours[0], "2027-01-11"), [{ start: 540, end: 1200 }]);
});

test("Skansen Öland rejects the Båstad sibling, a detached FAQ and modified or partial holidays", () => {
  const today = "2026-12-13";
  assert.throws(() => read(timetable.replace("Hotel Skansen Öland", "Hotel Skansen Båstad"), today), /Öland/u);
  assert.throws(() => read(timetable, today, admission.replace('aria-controls="faq2"', 'aria-controls="wrong"')), /public FAQ/u);
  assert.throws(() => read(timetable.replace("2026-12-03T", "2025-12-03T"), today), /Unreviewed/u);
  assert.throws(() => read(timetable.replace("Julafton STÄNGT", "Julafton"), today), /Incomplete/u);
  assert.throws(() => read(timetable.replace("Avvikande öppettider jul &amp; nyår", "Archive"), today), /Withdrawn/u);
});
