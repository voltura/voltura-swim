import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { rosenlundCompetition } from "../scripts/rosenlund-competition.mjs";

const url = "https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/rosenlundsbadet/oppettider-och-kontakt";
const source = { url, checkedAt: "2026-12-12T16:05:28.992Z" };
const holidays = [
  "Nyårsdagen stängt", "Trettondedag jul 10.00-17.00", "Skärtorsdag 06.30-20.00", "Långfredag 10.00–17.00",
  "Påskafton 10.00–15.00", "Påskdagen 10.00–17.00", "Annandag påsk 10.00–17.00", "Första maj 10.00–17.00",
  "Kristi himmelsfärdsdag 10.00–17.00", "Nationaldagen 10.00–17.00", "Midsommarafton stängt",
  "Midsommardagen 10.00-17.00", "Alla helgons dag 10.00-17.00", "Julafton stängt", "Juldagen stängt",
  "Annandag jul 10.00–17.00", "Nyårsafton 10.00–15.00",
];
const rows = [
  ["Fre 12/3", "14.00-20.30", "Simbassängen *", "Grand Prix"],
  ["Lör 13/3", "10.00-17.30", "Simbassängen *", "Grand Prix"],
  ["Lör 20/3", "10.00-14.30", "Hoppbassängen", "Triangeltävling"],
  ["Sön 4/4", "10.00-15.00", "Simbassängen *", "Brita Memorial"],
  ["Sön 6/6", "10.00-17.30", "Simbassängen *", "Östsvenska mästerskapen"],
];
function pane(title, inner) {
  return '<div class="sv-script-portlet"><h2>' + title + '</h2></div>' +
    '<div class="sol-decoration-expand"><div class="sv-decoration-content">' + inner + '</div></div>';
}
const page = (list = rows) => '<link rel="canonical" href="' + url + '"><main><h1>Öppettider och kontakt</h1>' +
  pane("Avvikande öppettider i samband med helgdagar", "<p>Öppettiderna gäller receptionen. " +
    "Badtiden upphör 30 minuter efter receptionen har stängt.</p><ul>" +
    holidays.map(item => "<li>" + item + "</li>").join("") + "</ul>") +
  pane("Avvikande öppettider i bassäng 2027", "<p>Under nedanstående datum, tider och bassänger är det stängt för allmänheten.</p>" +
    "<table><tr><th>Datum</th><th>Tid</th><th>Bassäng</th><th>Aktivitet</th></tr>" +
    list.map(row => "<tr>" + row.map(text => "<td>" + text + "</td>").join("") + "</tr>").join("") + "</table>") + "</main>";
const period = Array.from({ length: 7 }, (_, index) => [{ start: index < 5 ? 390 : 600, end: index < 5 ? 1230 : 1050 }]);
const timetable = () => ({ hours: [
  { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 50, week: period },
  { label: "Äventyrsbad", kind: "swim", poolKind: "leisure", week: period },
  { label: "Reception", kind: "entry", week: period },
], holidays: [], exceptions: [], notices: [] });

test("Rosenlund subtracts only named 50 m race reservations and preserves separate pools", () => {
  const x = timetable();
  rosenlundCompetition(load(page()), source, x, "2026-12-12");
  assert.deepEqual(x.hours, timetable().hours);
  assert.deepEqual(x.exceptions.map(item => [item.from, item.label, item.intervals]), [
    ["2027-03-12", "Motionssim", [{ start: 390, end: 840 }]],
    ["2027-03-13", "Motionssim", []],
    ["2027-04-04", "Motionssim", [{ start: 900, end: 1050 }]],
    ["2027-06-06", "Motionssim", []],
  ]);
  assert.equal(x.notices.length, 4);
  assert.equal(x.notices.some(item => item.from === "2027-03-20"), false);
});

test("Rosenlund cannot reopen explicit swimming closures or unknown hours", () => {
  const x = timetable();
  x.exceptions = [
    { from: "2027-03-12", to: "2027-03-12", label: "Motionssim", kind: "swim", intervals: [] },
    { from: "2027-03-13", to: "2027-03-13", label: "Motionssim", kind: "swim", unconfirmed: true },
  ];
  rosenlundCompetition(load(page()), source, x, "2027-03-12");
  assert.deepEqual(x.exceptions.filter(item => item.from === "2027-03-12").at(-1).intervals, []);
  assert.equal(x.exceptions.filter(item => item.from === "2027-03-13").length, 1);
});

test("Rosenlund rejects conflicting titles and bad dates before certification; old edition expires", () => {
  for (const [body, message] of [
    [page().replace(/<link[^>]+>/u, ""), /Unrecognized/],
    [page().replace("Fre 12/3", "Lör 12/3"), /Ambiguous/],
    [page([...rows, rows[0]]), /Ambiguous/],
    [page().replace("Nationaldagen 10.00–17.00", "Nationaldagen öppet"), /Invalid.*holiday/],
    [page().replace("bassäng 2027", "bassäng 2028"), /Missing.*programme/],
  ]) assert.throws(() => rosenlundCompetition(load(body), source, timetable(), "2026-12-12"), message);
  const x = timetable();
  rosenlundCompetition(load(page()), source, x, "2028-01-01");
  assert.deepEqual(x, timetable());
});

test("Rosenlund ignores an explicitly hidden stale competition row", () => {
  const x = timetable();
  const old = page().replace("</table>", '<tr hidden><td>Fre 9/4</td><td>10.00-20.30</td><td>Simbassängen *</td><td>Stale event</td></tr></table>');
  rosenlundCompetition(load(old), source, x, "2026-12-12");
  assert.equal(x.exceptions.some(item => item.from === "2027-04-09"), false);
});
