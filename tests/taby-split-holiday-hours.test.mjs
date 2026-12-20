import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { medleyHours } from "../scripts/medley.mjs";

const url = "https://www.medley.se/taby-simhall/";
const taby = { id: "taby-simhall", url };
const lap = "50-m motionssim";
const row = (date, value, attrs = "") =>
  `<div class="price-item" ${attrs}><span class="price-label">${date}</span><span class="price-value">${value}</span></div>`;
const panel = (label, items) => `<section class="info-box"><h4>${label}</h4>${items}</section>`;
const weekdayCells = '<td><time datetime="06:00">06:00</time><time datetime="21:00">21:00</time></td>'.repeat(7);
const page = (rows, extra = "", canonical = url + "oppettider/") =>
  `<link rel="canonical" href="${canonical}"><main><h1>Öppettider på Täby Simhall</h1>
   <table><tbody><tr><td>${lap}</td>${weekdayCells}</tr>
    <tr><td>50-m snabbsim</td>${weekdayCells}</tr></tbody></table>${panel(lap, rows)}${extra}</main>`;
const parse = (markup, date = "2026-12-20") => medleyHours(load(markup), taby, date, date + "T11:00:00Z");
const get = (result, from, label = lap) => result.exceptions.find(row => row.from === from && row.label === label);
const weekdays = [
  ["(28 Dec)", "2026-12-28", "16:00-22:00", 960, 1320],
  ["(29 Dec)", "2026-12-29", "16:00-21:00", 960, 1260],
  ["(4 Jan)", "2027-01-04", "18:15-22:00", 1095, 1320],
  ["(5 Jan)", "2027-01-05", "19:00-21:00", 1140, 1260],
  ["(7 Jan)", "2027-01-07", "18:00-21:00", 1080, 1260]
];

test("Täby preserves both sessions and the gap on five reviewed holiday dates", () => {
  const holiday = row("Julafton (24 Dec)", "Stängt");
  const parsed = parse(page(holiday + weekdays.map(([label, , evening]) =>
    row(label, evening) + row(label, "06:00-10:00")).join("")));
  for (const [, date, , start, end] of weekdays) {
    assert.deepEqual(get(parsed, date).intervals, [{ start: 360, end: 600 }, { start, end }]);
    assert.ok(!parsed.notices.some(note => note.from === date && note.text.includes("Motstridiga")));
  }
  assert.deepEqual(get(parsed, "2026-12-24").intervals, []);
});

test("Täby leaves overlaps, hidden candidates, changed scope and competing rows unconfirmed", () => {
  const date = "(28 Dec)", first = row(date, "06:00-10:00"), second = row(date, "16:00-22:00");
  for (const markup of [
    page(first + row(date, "09:00-22:00")),
    page(first + row(date, "16:00-22:00", "hidden")),
    page(first + row(date, "Stängt")),
    page(first + row(date, "16:00-??")),
    page(first + second + row(date, "12:00-13:00")),
    page(first, panel(lap, second)),
    page(first + second, "", "https://www.medley.se/"),
  ]) {
    assert.equal(get(parse(markup), "2026-12-28").unconfirmed, true);
  }
  const split = page(first + second, panel("50-m snabbsim", first + second));
  assert.equal(get(parse(split), "2026-12-28", "50-m snabbsim").unconfirmed, true);
  assert.equal(get(parse(split, "2027-12-20"), "2027-12-28").unconfirmed, true);
});
