import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const broby = venues.find(venue => venue.id === "broby-simhall");
const url = broby.url.replace("www.", "");
const page = '<link rel="canonical" href="' + url + '"><main><h1>Simhall och friluftsbad</h1><div>'
  + '<h2>Simhallens öppettider</h2><p>Oridnarie öppettider igen from. 5/1 2027, vattengymporna startar igen vecka 4.</p>'
  + '<p><strong>Tisdag 15/12<br></strong>06.00-10.00: Motionssim</p><p>15.00-19.00: Motionssim</p>'
  + '<p><strong>Torsdag 17/12<br></strong>06.00-08.30: Motionssim (OBS! Vi stänger tidigare här.)</p><p>15.00-19.00: Motionssim</p>'
  + '<h4 id="h-JulNyarsoppet2026">Jul &amp; Nyårsöppet 2026</h4>'
  + '<p>Fredag 18/12</p><p>16.00-19.00 Allmänbad med julmys</p>'
  + '<p>Tisdag 22/12</p><p>06.00-09.00 Motionssim</p><p>10.00-14.00 Allmänbad</p><p>15.00-18.00 Motionssim</p>'
  + '<p>Måndag 28/12</p><p>16.00-19.00 Allmänbad</p>'
  + '<p>Tisdag 29/12</p><p>06.00-09.00 Motionssim</p><p>10.00-14.00 Allmänbad</p>'
  + '<p>Kassan stänger 30 minuter före angiven sluttid.</p></div></main>';
const stamp = "2026-12-16T11:40:00Z";
const parse = (html, date = "2026-12-16", prior) => parseRegistered(broby, html, html, date, stamp, undefined, prior).sections[0];

test("Broby's dated edition separates public swim, lap swim and last entry", () => {
  const section = parse(page);
  const on = (label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);
  assert.deepEqual(on("Allmänbad", "2026-12-22"), [{ start: 600, end: 840 }]);
  assert.deepEqual(on("Motionssim", "2026-12-22"), [{ start: 360, end: 540 }, { start: 900, end: 1080 }]);
  assert.deepEqual(on("Insläpp", "2026-12-22"), [{ start: 360, end: 510 }, { start: 600, end: 810 }, { start: 900, end: 1050 }]);
  assert.deepEqual(on("Allmänbad", "2026-12-28"), [{ start: 960, end: 1140 }]);
  assert.deepEqual(on("Motionssim", "2026-12-29"), [{ start: 360, end: 540 }]);
  for (const date of ["2026-12-20", "2026-12-30", "2027-01-05", "2027-12-22"]) {
    assert.equal(on("Allmänbad", date), null);
  }
});

test("Broby rejects a wrong canonical, conflicting weekday, missing hours and overlap", () => {
  for (const bad of [page.replace(url, url + "/wrong"), page.replace("Fredag 18/12", "Söndag 18/12"),
    page.replace("<p>16.00-19.00 Allmänbad med julmys</p>", ""),
    page.replace("10.00-14.00 Allmänbad", "08.00-14.00 Allmänbad")]) {
    assert.throws(() => parse(bad), /Broby/u);
  }
});

test("Broby accepts its revised December 19 page and fails closed on a partial edit", () => {
  const now = "2026-12-20";
  const updated = page.replace("Oridnarie öppettider igen from. 5/1 2027, vattengymporna startar igen vecka 4.",
    "Ordinarie öppettider gäller igen från den 5 januari. Vattengympa startar igen vecka 4.")
    .replace("h-JulNyarsoppet2026", "h-Julochnyarsoppet")
    .replace("Jul &amp; Nyårsöppet 2026", "Jul- och nyårsöppet")
    .replaceAll("/12", " december")
    .replace("OBS! Vi stänger tidigare här.", "observera att vi stänger tidigare")
    .replace("</main>", "<p>Senast uppdaterad: 19 december 2026</p></main>");
  const complete = parse(updated, now);
  assert.deepEqual(complete.exceptions, parse(page).exceptions);
  assert.throws(() => parse(updated.replace("<p>15.00-18.00 Motionssim</p>", ""), now, complete), /Incomplete Broby/u);
  assert.throws(() => parse(updated.replace("19 december 2026", "19 december 2025"), now, complete), /Broby Christmas edition/u);
  const weeklyOnly = page.replace(/(<h2>Simhallens öppettider<\/h2>).*?(<p>Kassan stänger)/u,
    "$1<p>Måndag</p><p>16.00-19.00 Allmänbad</p>$2");
  assert.throws(() => parse(weeklyOnly, now, complete), /Missing previously verified Broby/u);
  assert.equal(parse(weeklyOnly, "2027-01-05", complete).hours[0].week[0][0].start, 960);
});
