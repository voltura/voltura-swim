import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { ulricehamnChristmas, ulricehamnWinterEvent } from "../scripts/ulricehamn-christmas.mjs";

const url = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/jullovet";
const date = "2026-12-13";
const footer = "<dl><dt>Senast uppdaterad:</dt><dd>10 december 2026</dd></dl>";
const main = `<h2 id="h-Oppettider31augustitill31maj">Öppettider</h2><div><div class="sv-text-portlet-content"><p>
<strong>OBS! Avvikande öppettider 20 december 2026 till 8 januari 2027</strong> <a href="${url}">Jullovet</a></p></div></div>` + footer;
const dates = Array.from({ length: 20 }, (_, i) => addDays("2026-12-20", i));
const formatted = day => weekdays[weekday(day)] + " " + Number(day.slice(8)) + " " + (day.slice(5, 7) === "12" ? "december" : "januari");
const calendar = `<link rel="canonical" href="${url}"><div id="svid12_396dbfaa1a23a75bd84df4af"><div class="sv-text-portlet-content">
<h2 id="h-Simochsporthallen">Sim- och sporthallen</h2><p>Sista insläpp är 30 minuter innan stängning. Ordinarie öppettider gäller från och med lördag 9 januari 2027.</p>` +
  dates.map((day, i) => {
    if (i === 0) return "<h3>" + formatted(day) + "</h3><ul><li>Bad: Vinterglöd</li><li>Gym öppet: klockan 10.00 till 15.30</li></ul>";
    if (i === 1) return "<h3>" + formatted(day) + "</h3><ul><li>Simhallen öppen: klockan 10.00 till 20.00. Vuxenbad (18+) från klockan 16.00.</li><li>Gym öppet: klockan 08.00 till 20.00.</li></ul>";
    if (i === 4) return "<h3>Julafton, juldagen och annandagen</h3><ul><li>Simhallen stängt.</li><li>Gym stängt.</li></ul>";
    if (i === 5 || i === 6) return "";
    return "<h3>" + formatted(day) + "</h3><ul><li>Simhallen öppen: klockan 06.30 till 08.30 och 10.00 till 18.00.</li><li>Gym öppet: klockan 06.30 till 18.00.</li></ul>";
  }).join("") + "</div></div>" + footer;
const run = (html, at = date) => ulricehamnChristmas(load(main), load(html), url, at);

test("Ulricehamn's published Christmas calendar separates water, age and last entry", () => {
  const x = run(calendar);
  assert.equal(x.size, 20);
  assert.deepEqual(x.get("2026-12-20"), [undefined, undefined, [{ start: 600, end: 930 }]]);
  const [entry, swim, gym] = x.get("2026-12-21");
  assert.deepEqual(entry.map(w => [w.start, w.end, w.restricted]), [[600, 960, undefined], [960, 1170, true]]);
  assert.equal(swim[1].end, 1200);
  assert.equal(gym[0].start, 480);
  assert.deepEqual(x.get("2026-12-25"), [[], [], []]);
  assert.equal(x.get("2027-01-05")[0][0].end, 480);
  assert.equal(run(calendar, "2027-01-09").size, 0);
  assert.throws(() => run(calendar.replace("10 december 2026", "10 december 2025")), /calendar/);
  assert.deepEqual(run(calendar.replace("10 december 2026", "12 december 2026")), x);
  assert.throws(() => run(calendar.replace("10 december 2026", "14 december 2026")), /calendar/);
});

test("Ulricehamn's Vinterglöd has three public onsite-ticket slots and one separate Funkis slot", () => {
  const eventUrl = "https://www.ulricehamn.se/arkiv/kalender/aktuella/2026-12-20-vinterglod---en-aktivitetsdag-for-alla";
  const event = '<link rel="canonical" href="' + eventUrl + '"><h1>Vinterglöd - en aktivitetsdag för alla</h1>' +
    '<div id="svid12_7c01cd571a1f88e234e9c94f"><h3 id="h-Simochsporthallenklockan101530">Sim- och sporthallen</h3>' +
    '<p>• Funkisöppet i simhallen mellan 9-10, därefter öppet för allmänheten<br>' +
    '• Gratis bad i simhallen, badbiljetter delas ut på plats till tre olika pass, klockan 10-11.30, 12-13.30 och 14-15.30</p></div>';
  const id = { exceptionsUrl: eventUrl };
  const make = () => ({ exceptions: [
    { from: "2026-12-20", to: "2026-12-20", kind: "entry", label: "Insläpp", unconfirmed: true },
    { from: "2026-12-20", to: "2026-12-20", kind: "swim", label: "Badet", unconfirmed: true },
  ] });
  const result = make();
  ulricehamnWinterEvent(id, load(event), date, result);
  assert.equal(result.exceptions[0].unconfirmed, true);
  assert.deepEqual(result.exceptions[1].intervals.map(x => [x.start, x.end, x.restricted]),
    [[540, 600, true], [600, 690, undefined], [720, 810, undefined], [840, 930, undefined]]);
  assert.equal(result.notices[0].url, eventUrl);
  const unavailable = make();
  ulricehamnWinterEvent(id, undefined, date, unavailable, result);
  assert.deepEqual(unavailable, result);
  const different = make();
  ulricehamnWinterEvent(id, load(event.replace("delas ut på plats", "säljs i förväg")), date, different, result);
  assert.equal(different.exceptions[1].unconfirmed, true);
  const missing = make();
  ulricehamnWinterEvent(id, load(event.replace("svid12_7c01cd571a1f88e234e9c94f", "unknown")), date, missing, result);
  assert.deepEqual(missing, result);
  const cancelled = make();
  ulricehamnWinterEvent(id, load(event.replace("Vinterglöd - en aktivitetsdag för alla", "Vinterglöd är inställt")), date, cancelled, result);
  assert.equal(cancelled.exceptions[1].unconfirmed, true);
});
