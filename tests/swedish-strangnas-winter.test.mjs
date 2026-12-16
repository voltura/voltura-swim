import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { strangnasWinterHours } from "../scripts/larslunda-holiday.mjs";
import { weekdays } from "../scripts/swedish-timetable.mjs";

const base = "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/";
const lars = "larslunda-simhall", akers = "akersbadet";
const sources = { [lars]: { url: base + lars + "/oppettider-i-larslunda-simhall" },
  [akers]: { url: base + akers } };
const groups = [{ kind: "swim", label: "Allmänbad" }, { kind: "swim", label: "Motionssim" }, { kind: "entry", label: "Entré" }];
const tableRows = ($, table) => table.find("tr").toArray().map(node =>
  $(node).children("th,td").toArray().map(cell => $(cell).text()));
const dateRow = (iso, cells) => {
  const [, month, day] = iso.split("-");
  return [weekdays[weekday(iso)], Number(day) + "/" + Number(month), ...cells];
};
const make = (id, rows) => {
  const isLars = id === lars;
  const h1 = isLars ? "Öppettider i Larslunda simhall" : "Åkersbadet";
  const cap = isLars ? "Öppettider Larslunda simhall från 21 december till 8 januari" : "Öppettider Åkersbadet 21 december till 9 januari";
  const header = isLars ? ["Dag", "Datum", "Motionssim", "Allmänbad"] : ["Dag", "Datum", "Typ av bad", "Öppettider"];
  return `<head><link rel="canonical" href="${new URL(sources[id].url).pathname}"><meta name="Last-Modified" content="2026-12-14T11:53:28+0100"></head>
    <h1>${h1}</h1><table><caption>${cap}</caption>${[header, ...rows].map(row => "<tr>" +
      row.map(cell => "<td>" + cell + "</td>").join("") + "</tr>").join("")}</table>`;
};
const run = (id, html, today = "2026-12-16") => strangnasWinterHours(load(html), id, sources[id], today, groups, tableRows,
  { lead: 60, swimLead: 30 });

test("Larslunda holiday columns are water hours and do not imply a cashier schedule", () => {
  const rows = Array.from({ length: 19 }, (_, i) =>
    dateRow(addDays("2026-12-21", i), i === 3 ? ["Stängt", "Stängt"] : ["06.00-21.00", "10.00-18.30"]));
  const html = make(lars, rows);
  const result = run(lars, html);
  assert.equal(result.length, 57);
  assert.deepEqual(result.find(x => x.from === "2026-12-22" && x.label === "Motionssim").intervals, [{ start: 360, end: 1260 }]);
  assert.equal(result.find(x => x.from === "2026-12-22" && x.kind === "entry").unconfirmed, true);
  assert.ok(result.filter(x => x.from === "2026-12-24").every(x => x.intervals?.length === 0));
  assert.deepEqual(run(lars, html, "2027-01-09"), []);
  assert.throws(() => run(lars, html.replace("Allmänbad", "Kassan")), /holiday columns/u);
  assert.throws(() => run(lars, html.replace("2026-12-14T", "2025-12-14T")), /holiday edition/u);
});

test("Åkersbadet applies cutoffs to contiguous opening and does not invent hours on missing dates", () => {
  const dates = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-26", "2026-12-28", "2026-12-29",
    "2026-12-30", "2027-01-02", "2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09"];
  const rows = dates.map(date => dateRow(date, ["Allmänbad", "12.00-18.00"]));
  rows.push(dateRow("2026-12-22", ["Motionssim", "18.00-20.00"]));
  const html = make(akers, rows);
  const result = run(akers, html);
  assert.deepEqual(result.filter(x => x.from === "2026-12-22").map(x => x.intervals),
    [[{ start: 720, end: 1080 }], [{ start: 1080, end: 1170 }], [{ start: 720, end: 1140 }]]);
  for (const date of ["2026-12-24", "2027-01-10"]) {
    assert.ok(result.filter(x => x.from === date).every(x => x.unconfirmed));
  }
  assert.deepEqual(run(akers, html, "2027-01-11"), []);
  assert.throws(() => run(akers, html.replace("18.00-20.00", "17.00-20.00")), /Overlapping/u);
});
