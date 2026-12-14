import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { nolhagaChristmas } from "../scripts/nolhaga-holiday-hours.mjs";

const source = { url: "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/oppettiderpriser/", checkedAt: "2026-12-13T10:00:00Z" };
const hours = ["Reception", "Mjörn", "Färgen", "Upplevelsebad"].map((label, index) => ({ label, kind: index ? "swim" : "entry" }));
const regular = [
  "Reception: kl. 12.30–19", "Motionssim: kl. 13–20* i stora bassängen Mjörn.",
  "Upplevelsebad och relax: kl. 13–20*", "Receptionen stänger kl. 19 så hämta ut ditt armband innan dess.",
];
const pass = [
  "Reception: kl. 9.30–19",
  "kl. 6.30–8.30 i stora bassängen Mjörn (inpassering kl. 6.30–8)",
  "kl. 6.30–8.15 i kombibassängen Färgen (djup 130 cm)", "Endast för dig med årskort/ klippkort, från 12 år.",
  "kl. 10–19 i stora bassängen Mjörn.", "Upplevelsebad och relax: kl. 10–20*",
  "Kombibassängen Färgen 90 cm: kl. 11.15–19", "För att bada i kombibassängen behöver du ha bokat plats till upplevelsebadet",
  "Receptionen stänger kl. 19 så hämta ut ditt armband innan dess.",
];
const nye = [
  "Reception: kl. 8.30–14.00", "kl. 6.30–8.45 i kombibassängen Färgen, djup 130 cm",
  "6.30–14.30 i stora bassängen Mjörn", "Endast för dig med årskort/ klippkort för dig mellan 6.30-8.30",
  "Upplevelsebad och relax: kl. 09–15", "Receptionen stänger kl. 14 så hämta ut ditt armband innan dess.",
  "Kombibassängen Färgen 90 cm: kl. 11.15–14.30", "För att bada i kombibassängen behöver du ha bokat plats till upplevelsebadet",
];
const day = (date, rows) => `<h2>${weekdays[weekday(date)]} ${Number(date.slice(8))} ${date.slice(5, 7) === "12" ? "dec" : "jan"}</h2>
<p>${rows.join("<br>")}</p>`;
const body = Array.from({ length: 19 }, (_, i) => {
  const d = addDays("2026-12-21", i);
  return day(d, i === 1 ? pass : i === 10 ? nye : regular);
}).join("");
const fixture = `<link rel="canonical" href="${source.url}"><time datetime="2026-12-10T11:56:08"></time>
<div><h2>Öppettider jul (v.52–1)</h2></div><div class="c-accordion"><details><div>${body}</div></details></div>`;
const run = (html, date = "2026-12-13", prior) => nolhagaChristmas(load(html), source, date, hours, prior);

test("Nolhaga keeps 19 holiday dates, pool scope, pass-only entry and booking separate", () => {
  const result = run(fixture);
  const get = (date, label) => result.find(row => row.from === date && row.label === label);
  assert.equal(result.length, 76);
  assert.equal(get("2026-12-21", "Färgen").unconfirmed, true);
  assert.deepEqual(get("2026-12-21", "Upplevelsebad").intervals, [{ start: 780, end: 1200 }]);
  assert.equal(get("2026-12-21", "Reception").intervals[0].end, 1140);
  assert.deepEqual(get("2026-12-22", "Reception").intervals[0], { start: 390, end: 480,
    restricted: true, note: "Årskort eller klippkort, från 12 år" });
  assert.equal(get("2026-12-22", "Mjörn").intervals[0].end, 510);
  assert.equal(get("2026-12-22", "Färgen").intervals.at(-1).publicBookable, true);
  assert.deepEqual(get("2026-12-31", "Mjörn").intervals.at(-1), { start: 510, end: 870 });
  assert.deepEqual(get("2027-01-01", "Mjörn").intervals, [{ start: 780, end: 1200 }]);
  assert.equal(run(fixture, "2027-01-09").length, 0);
  assert.throws(() => run(fixture.replace("2026-12-10T11:56:08", "2025-12-10T11:56:08")), /edition/);
  assert.throws(() => run(fixture.replace("Endast för dig med årskort/ klippkort, från 12 år.", "")), /pass-only/);
  assert.throws(() => run(fixture.replace("Öppettider jul", "Övriga tider"), undefined, { exceptions: result }), /Missing Nolhaga/);
});
