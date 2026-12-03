import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

test("Torvalla applies dated pool and reception closures from the published edition", () => {
  const venue = venues.find(item => item.id === "torvalla-simhall");
  const block = (title, regular, exception) => `<div class="faq-block"><h2>${title}</h2><div class="faq-block__body">
    ${exception ? `<h3>Avvikande öppettider</h3><ul><li>${exception}</li></ul>` : ""}${regular}</div></div>`;
  const partial = "17 december – stängt mellan 16.30–20.00";
  const early = "17 december – bassängen stänger 16.30";
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const hoursList = hours => "<ul>" + weekdays.map(day => "<li>" + day + ": " + hours + "</li>").join("") + "</ul>";
  const lapWeek = weekdays.map(day => "<h3>" + day + "</h3><ul><li>13.00–21.00 Motionssim</li></ul>").join("");
  const opening = '<meta name="Last-Modified" content="2026-10-23T07:40:40Z"><main>'
    + block("Receptionens öppettider", "<h3>Öppettider</h3>" + hoursList("06.30–20.30"), partial)
    + block("Stora bassängens öppettider", lapWeek, partial)
    + block("Undervisningsbassängens öppettider", hoursList("14.00–16.00 Lek"))
    + block("Äventyrsplaskens öppettider", "<h3>Öppettider</h3>" + hoursList("08.00–19.30 Lek"), early)
    + "</main>";
  const parse = today => parseRegistered(venue, opening, undefined, today, today + "T12:00Z").sections[0];
  const section = parse("2026-12-03");
  const [reception, lap, teaching, splash] = section.hours;
  assert.deepEqual(hoursFor(section, reception, "2026-12-17"), [{ start: 390, end: 990 }, { start: 1200, end: 1230 }]);
  assert.deepEqual(publicHoursFor(section, lap, "2026-12-17"), [{ start: 780, end: 990 }, { start: 1200, end: 1230 }]);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-17"), [{ start: 840, end: 960 }]);
  assert.deepEqual(hoursFor(section, splash, "2026-12-17"), [{ start: 480, end: 990 }]);
  assert.deepEqual(section.notices.map(notice => notice.text), [partial, "Äventyrsplask: " + early]);
  assert.deepEqual(parse("2027-12-01").exceptions, []);
});
