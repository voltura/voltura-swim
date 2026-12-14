import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { publicHoursFor } from "../src/availability.ts";

const ko = venues.find(v => v.id === "kopings-bad-och-sport");
const ma = venues.find(v => v.id === "malmabadet");
const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const table = (headers, rows) => '<table><tr>' + headers.map(s => "<th>" + s + "</th>").join("") + "</tr>" +
  rows.map(row => "<tr>" + row.map(s => "<td>" + s + "</td>").join("") + "</tr>").join("") + "</table>";
const rows = (regular, lap = []) => weekdays.map((day, i) => [day, regular[i], lap[i] ?? ""]);
const page = (v, d, body) => '<link rel="canonical" href="' + v.hoursUrl + '">' +
  '<time datetime="2026-12-' + d + 'T09:00:00+01:00"></time>' +
  "<p>Senast uppdaterad: " + d + " december 2026</p>" + body;

const koPage = page(ko, "11", '<div class="sv-text-portlet">' +
  table(["", "Innebadet", "Undervisnings-bassäng"], rows(["11.00-20.00", "6.00-20.00(17.30-20.00 endast motionssim, ej på loven)",
    "11.00-20.00", "6.00-20.00", "6.00-20.00", "9.00-17.00", "9.00-17.00"])) +
  "<p>Reception och café stänger en timme innan badet stänger</p>" +
  "<p>Sista insläpp sker när receptionen stänger. Bassängerna och relaxen stänger 30 minuter innan stängningstid.</p></div>" +
  "<div><h2>Avvikande öppettider i Jul & Nyår</h2><ul>" +
  "<li>Julafton, Juldagen, Nyårsafton och Nyårsdagen är badet STÄNGT</li><li>Trettondag jul 6/1 öppet 9.00-17.00</li></ul></div>" +
  '<div><p class="tableheading"><strong>Öppettider Jullovet 21 december-10 januari 2027</strong></p><table>' +
  ["10.00-20.00", "06.00-20.00", "10.00-20.00", "06.00-20.00", "06.00-20.00", "09.00-17.00", "09.00-17.00"]
    .map((clock, i) => "<tr><td>" + weekdays[i] + "</td><td>" + clock + "</td></tr>").join("") + "</table></div>");

const maPage = page(ma, "09", '<div class="sv-text-portlet">' +
  table(["Dag", "Öppettider", "Morgon/kvällssim – endast motionssim"], rows(["15.00-20.00", "15.00-19.30", "15.00-20.00",
    "15.00-19.30", "15.00-20.00", "10.00-14.00", "Stängt"], ["17.30-20.00", "", "06.45-08.00", "", "06.45-08.00"])) +
  "<p>Kassan stänger en timme före stängningstid och bassängen stänger 30 minuter innan stängning (gäller ej morgonsim).</p></div>" +
  '<div><h2 id="h-Avvikandeoppettider">Avvikande öppettider</h2>' +
  [
    "Fre 18/12 15.00-17.30 Familjebad med disco. Ingen anmälan krävs", "17.30-20.00 Disco från 7 år och uppåt. Föranmälan krävs",
    "Lör 19/12 10.00-14.00", "Mån 21/12 10.00-20.00 Inget kvällssim", "Tis 22/12 10.00-19.30",
    "Ons 23/12-Lö 26/12 stängt", "Mån 28/12 10.00-20.00 Inget kvällssim", "Tis 29/12 10.00-19.30",
    "Ons 30/12 06.45-08.00 Morgonsim, 10.00-20.00", "Tor 31/12-Fre 1/1 Stängt", "Lör 2/1 10.00-14.00",
    "Mån 4/1 10.00-20.00", "Tis 5/1 10.00-19.30", "Ons 6/1 10.00-14.00 (Trettondedag jul)",
    "Tors 7/1 10.00-19.30", "Fre 8/1 06.45-08.00, 10.00-20.00", "Lör 9/1 10.00-14.00",
  ].map(text => '<p class="vmkf-p">' + text + "</p>").join("") + "</div>");

const section = (v, content, day = "2026-12-13") =>
  parseRegistered(v, content, undefined, day, day + "T12:00:00Z").sections[0];
const dateHours = (s, i, date) => publicHoursFor(s, s.hours[i], date).map(x => [x.start, x.end]);
const posted = (s, i, date) => s.exceptions.find(e => e.from === date && e.label === s.hours[i].label).intervals.map(x => [x.start, x.end]);

test("Köping's Christmas table uses published dates and separate admission and water cutoffs", () => {
  const s = section(ko, koPage);
  assert.equal(s.exceptions.length, 63);
  assert.deepEqual(posted(s, 0, "2026-12-21"), [[600, 1170]]);
  assert.deepEqual(dateHours(s, 1, "2026-12-22"), []);
  assert.deepEqual(dateHours(s, 0, "2026-12-24"), []);
  assert.deepEqual(posted(s, 0, "2027-01-06"), [[540, 990]]);
  assert.deepEqual(dateHours(s, 2, "2027-01-06"), [[540, 960]]);
  assert.deepEqual(posted(s, 0, "2027-01-10"), [[540, 990]]);
  assert.deepEqual(dateHours(s, 0, "2027-01-11"), [[660, 1140]]);
  assert.deepEqual(section(ko, koPage, "2027-01-08").exceptions, s.exceptions);
  assert.equal(section(ko, koPage, "2027-12-13").exceptions.length, 0);
});

test("Malmabadet's slash dates distinguish walk-in disco, exempt morning swim and entry cutoffs", () => {
  const s = section(ma, maPage);
  assert.equal(s.exceptions.length, 60);
  assert.deepEqual(dateHours(s, 0, "2026-12-18"), [[900, 1050]]);
  for (const date of ["2026-12-23", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(dateHours(s, 0, date), []);
  }
  assert.deepEqual(posted(s, 0, "2027-01-06"), [[600, 810]]);
  assert.deepEqual(dateHours(s, 2, "2027-01-06"), [[600, 780]]);
  assert.deepEqual(dateHours(s, 1, "2027-01-08"), [[405, 480]]);
  assert.deepEqual(dateHours(s, 2, "2027-01-08"), [[405, 480], [600, 1140]]);
  assert.deepEqual(section(ma, maPage, "2027-01-03").exceptions, s.exceptions);
  assert.equal(section(ma, maPage, "2027-12-13").exceptions.length, 0);
});

test("Köping rejects incomplete, contradictory and unrelated holiday evidence", () => {
  assert.throws(() => section(ko, koPage.replace("10 januari 2027", "10 januari 2028")), /timetable edition/u);
  assert.throws(() => section(ko, koPage.replace("<tr><td>Söndag</td><td>09.00-17.00</td></tr>", "")), /Incomplete/u);
  assert.throws(() => section(ma, maPage.replace("Ons 6/1", "Tor 6/1")), /weekday disagree/u);
  assert.throws(() => section(ma, maPage.replace("Föranmälan krävs", "Alla välkomna")), /disco split/u);
  assert.throws(() => section(ma, maPage.replace("Mån 4/1 10.00-20.00", "Mån 4/1")), /holiday row/u);
  assert.throws(() => section(ma, maPage.replace(ma.hoursUrl, ko.hoursUrl)), /Wrong Köping/u);
  assert.throws(() => section(ma, maPage.replace("09 december 2026", "09 december 2025")), /Unverified/u);
});
