import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import { medleyHours } from "../scripts/medley.mjs";

const v = { id: "lidingo-simhall", url: "https://www.medley.se/lidingo-simhall/" };
const times = (end, note = "") => '<td><time datetime="06:00">06:00</time>–<time datetime="' + end + '">' + end
  + '</time>' + note + '</td>';
const row = (label, friday) => '<tr><td>' + label + '</td>' + times("21:30").repeat(4) + friday + times("18:30").repeat(2) + '</tr>';
const make = note => '<link rel="canonical" href="' + v.url + 'oppettider/"><main><h1>Öppettider på Lidingö Simhall</h1>'
  + '<table><tbody>' + row("25m bassängen", times("17:30", note))
  + row("Gym", times("21:00")) + '</tbody></table></main>';
const note = '<small class="oh-info">Dagens öppettider gäller endast 11/12</small>';
const parse = (d, html = make(note)) => medleyHours(load(html), v, d, d + "T12:00:00Z");
test("Lidingö keeps the 11 December swim interval out of the recurring Friday timetable", () => {
  const dated = parse("2026-12-11");
  assert.deepEqual(dated.exceptions.find(e => e.from === "2026-12-11")?.intervals, [{ start: 360, end: 1050 }]);
  const later = parse("2026-12-16");
  const swim = later.hours.find(h => h.label === "25m bassängen");
  assert.equal(swim.week[4], null);
  assert.deepEqual(swim.week[3], [{ start: 360, end: 1290 }]);
  assert.deepEqual(later.hours.find(h => h.kind === "gym").week[4], [{ start: 360, end: 1260 }]);
  assert.equal(later.exceptions.some(e => e.from === "2026-12-11"), false);
  assert.equal(parse("2027-12-10").exceptions.some(e => e.from === "2027-12-10"), false);
  assert.deepEqual(parse("2026-12-16", make("")).hours.find(h => h.label === "25m bassängen").week[4], [{ start: 360, end: 1050 }]);
  assert.equal(parse("2026-12-16", make(note.replace("11/12", "18/12"))).hours.find(h => h.label === "25m bassängen").week[4], null);
});
