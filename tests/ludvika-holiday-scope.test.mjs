import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { ludvikaChristmas } from "../scripts/ludvika-holiday-hours.mjs";

const url = "https://www.ludvika.se/uppleva-och-gora/sporthallen-ludvika/sporthallen-och-badets-oppettider-och-priser";
const source = { url, checkedAt: "2026-12-13T10:00:00Z" };
const date = "2026-12-13";
const groups = ["Stora bassängen", "Mellanbassängen", "Familjebadet", "Receptionen"].map((label, i) => ({ label, kind: i === 3 ? "entry" : "swim" }));
const rows = Array.from({ length: 17 }, (_, i) => {
  const d = addDays("2026-12-21", i);
  const title = [weekdays[weekday(d)], Number(d.slice(8)) + (d.slice(5, 7) === "12" ? " december" : " januari")];
  const normal = [["08.00–16.00*"], ["08.00–16.00"], ["08.00–18.00"], ["08.00–18.30"], ["08.00–17.45"]];
  const closed = [["Stängt"], ["Stängt"], ["Stängt"], ["Stängt"], ["Stängt"]];
  const dec26 = [[], [], [], [], ["Stängt"]];
  const dec27 = [
    ["10.30-12.30", "13.00-15.00"], ["10.30-12.30", "13.00-15.00"], ["10.30-12.30", "13.00-15.30"],
    ["10.30-13.00", "13.00-15.30"], ["10.30-14.45"],
  ];
  const specific = d === "2026-12-24" ? closed : d === "2026-12-26" ? dec26 : d === "2026-12-27" ? dec27 : normal;
  return "<tr>" + [title, ...specific].map(col => "<td>" + col.map(x => "<p>" + x + "</p>").join("") + "</td>").join("") + "</tr>";
}).join("");
const fixture = '<link rel="canonical" href="' + new URL(url).pathname + '">' +
  '<div class="sv-text-portlet"><h2 id="h-SporthallenJulNyar21december6januari">Sporthallen Jul &amp; Nyår 21 december-6 januari</h2></div>' +
  '<div><table><tr><th></th><th>Stora Bassängen</th><th><p>Mellan-</p><p>bassängen</p></th><th>Familjebadet</th><th>Ombyte</th><th>Receptionen</th></tr>' +
  rows + "</table></div><p>Sidan uppdaterades: 2026-12-10</p>";
const run = (html, at = date, previous) => ludvikaChristmas(load(html), source, at, groups, previous);

test("Ludvika keeps four holiday columns and does not invent the disputed family closing time", () => {
  const x = run(fixture);
  const row = (date, label) => x.exceptions.find(r => r.from === date && r.label === label);
  assert.equal(x.exceptions.length, 68);
  assert.equal(row("2026-12-21", "Familjebadet").intervals[0].end, 1080);
  assert.deepEqual(row("2026-12-24", "Receptionen").intervals, []);
  assert.equal(row("2026-12-26", "Stora bassängen").unconfirmed, true);
  assert.deepEqual(row("2026-12-27", "Familjebadet").intervals, [{ start: 630, end: 750 }]);
  assert.match(x.notices[0].text, /sluttiden skiljer sig/);
  assert.deepEqual(row("2026-12-27", "Receptionen").intervals, [{ start: 630, end: 885 }]);
  assert.throws(() => run(fixture.replace("2026-12-10", "2025-12-10")), /edition/);
  assert.throws(() => run(fixture.replace("h-SporthallenJulNyar21december6januari", "annet"), undefined, x), /Missing Ludvika/);
  assert.deepEqual(run(fixture, "2027-01-07").exceptions, []);
});
