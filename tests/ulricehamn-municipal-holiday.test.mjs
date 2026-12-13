import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { ulricehamnChristmas } from "../scripts/ulricehamn-christmas.mjs";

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
});
