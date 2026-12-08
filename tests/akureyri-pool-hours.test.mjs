import assert from "node:assert/strict";
import test from "node:test";
import { parseAkureyriPool, akureyriVenuesForRefresh } from "../scripts/akureyri-pool-hours.mjs";

const source = { url: "https://akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar", checkedAt: "2026-12-08T10:00:00Z" };

const hoursTable = (label, rows) => `<table>
<tr><th>${label}</th><th></th></tr>
${rows.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
</table>`;

// Captured main-pool page text, 2026-12-08. The live crawl was stale
// (Apr 2025); the values below are the Dec 2026 research values (page
// updated 24 Nov 2026). The Christmas table carries the stale "Jól 2025"
// group first — it must be ignored in favour of "Jól 2026".
const mainPoolPage = `<main>
<h2>Opnunartímar</h2>
${hoursTable("Vetraropnun 29. ágúst til 30. maí", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 19:00"],
  ["Sunnudaga:", "09:00 – 19:00"],
])}
${hoursTable("Sumaropnun 1. júní til 28. ágúst", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 19:00"],
  ["Sunnudaga:", "09:00 – 19:00"],
])}
<h2>Afgreiðslutími frídaga</h2>
<table>
<tr><th>Afgreiðslutími frídaga</th><th></th><th></th></tr>
<tr><td>Jól 2025</td><td></td><td></td></tr>
<tr><td>Aðfangadagur</td><td>24. desember</td><td>06:45-12:00</td></tr>
<tr><td>Jóladagur</td><td>25. desember</td><td>Lokað</td></tr>
<tr><td>Annar í jólum</td><td>26. desember</td><td>11:00-17:00</td></tr>
<tr><td>Gamlársdagur</td><td>31. desember</td><td>06:45-12:00</td></tr>
<tr><td>Nýársdagur</td><td>1. janúar</td><td>Lokað</td></tr>
<tr><td>Jól 2026</td><td></td><td></td></tr>
<tr><td>Þorláksmessa</td><td>23. desember</td><td>06:45-18:00</td></tr>
<tr><td>Aðfangadagur</td><td>24. desember</td><td>06:45-12:00</td></tr>
<tr><td>Jóladagur</td><td>25. desember</td><td>Lokað</td></tr>
<tr><td>Annar í jólum</td><td>26. desember</td><td>11:00-19:00</td></tr>
<tr><td>Gamlársdagur</td><td>31. desember</td><td>06:45-12:00</td></tr>
<tr><td>Nýársdagur</td><td>1. janúar</td><td>Lokað</td></tr>
<tr><td>Páskar 2026</td><td></td><td></td></tr>
<tr><td>Skírdagur</td><td>16. apríl</td><td>06:45-18:00</td></tr>
</table>
</main>`;

const glerarlaugPage = `<main>
<h2>Opnunartímar</h2>
${hoursTable("Vetraropnun 24. ágúst til 31. maí", [
  ["Mánudaga – föstudaga:", "6:45 – 8:00 og 18:00 – 21:00"],
  ["Laugardaga:", "09:00 – 14:30"],
  ["Sunnudaga:", "09:00 – 14:30"],
])}
${hoursTable("Sumaropnun 1. júní til 23. ágúst", [
  ["Mánudaga – föstudaga:", "06:45 – 08:00 og 16:00 – 21:00"],
  ["Laugardaga:", "09:00 – 14:30"],
  ["Sunnudaga:", "09:00 – 14:30"],
])}
</main>`;

const hriseyPage = `<main>
<h2>Opnunartímar</h2>
${hoursTable("Vetraropnun 17. ágúst til 5. júní", [
  ["Mánudaga – fimmtudaga:", "15:00 – 19:00"],
  ["Föstudaga:", "15:00 – 18:00"],
  ["Laugardaga – sunnudaga:", "13:00 – 16:00"],
])}
${hoursTable("Sumaropnun 6. júní til 16. ágúst", [
  ["Mánudaga – föstudaga:", "10:30 – 19:00"],
  ["Laugardaga – sunnudaga:", "10:30 – 17:00"],
])}
</main>`;

const grimseyPage = `<main>
<h2>Opnunartímar</h2>
${hoursTable("Vetraropnun 1. október til 14. maí", [
  ["Mánudaga – föstudaga:", "17:00 – 18:15"],
  ["Laugardaga – sunnudaga:", "Lokað"],
])}
${hoursTable("Sumaropnun 15. maí til 30. september", [
  ["Mánudaga – föstudaga:", "17:30 – 18:45"],
  ["Laugardaga – sunnudaga:", "Lokað"],
])}
</main>`;

const I = (start, end) => [{ start, end }];

test("Akureyri main pool: winter week and the Jól 2026 Christmas table", () => {
  const parsed = parseAkureyriPool(mainPoolPage, source, "sundlaug-akureyrar");
  assert.deepEqual(parsed.hours[0].week,
    [I(405, 1260), I(405, 1260), I(405, 1260), I(405, 1260), I(405, 1260), I(540, 1140), I(540, 1140)]);
  // The stale Jól 2025 group (26 Dec 11:00-17:00) is ignored; the 2026
  // group (26 Dec 11:00-19:00) decides.
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 405, end: 1080 }] },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [{ start: 660, end: 1140 }] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Akureyri Glerárlaug: pool timetable only, Sunday 09:00–14:30 required", () => {
  const parsed = parseAkureyriPool(glerarlaugPage, source, "glerarlaug");
  assert.deepEqual(parsed.hours[0].week[6], [{ start: 540, end: 870 }]);
  assert.deepEqual(parsed.hours[0].week[0], [{ start: 405, end: 480 }, { start: 1080, end: 1260 }]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
  // The stale Apr 2025 crawl's Sunday 09:00–12:00 must throw.
  const stale = glerarlaugPage.replace("09:00 – 14:30", "09:00 – 12:00");
  assert.throws(() => parseAkureyriPool(stale, source, "glerarlaug"), /Unexpected Glerárlaug/);
});

test("Akureyri Hrísey and Grímsey parse (labels inferred from sibling pages — see README)", () => {
  assert.deepEqual(parseAkureyriPool(hriseyPage, source, "sundlaugin-i-hrisey").hours[0].week,
    [I(900, 1140), I(900, 1140), I(900, 1140), I(900, 1140), I(900, 1080), I(780, 960), I(780, 960)]);
  assert.deepEqual(parseAkureyriPool(grimseyPage, source, "sundlaugin-i-grimsey").hours[0].week,
    [I(1020, 1095), I(1020, 1095), I(1020, 1095), I(1020, 1095), I(1020, 1095), [], []]);
  assert.ok(parseAkureyriPool(hriseyPage, source, "sundlaugin-i-hrisey").exceptions.every(exception => exception.unconfirmed === true));
  assert.ok(parseAkureyriPool(grimseyPage, source, "sundlaugin-i-grimsey").exceptions.every(exception => exception.unconfirmed === true));
});

test("Akureyri: throws on a missing Christmas group and an unknown pool", () => {
  const noChristmas = mainPoolPage.replace("Jól 2026", "Jól 2025");
  assert.throws(() => parseAkureyriPool(noChristmas, source, "sundlaug-akureyrar"), /Missing Akureyri Jól 2026/);
  assert.throws(() => parseAkureyriPool(mainPoolPage, source, "sundlaug-selfoss"), /Unknown/);
});

test("Akureyri: refresh descriptors cover 4 pools", () => {
  assert.equal(akureyriVenuesForRefresh().length, 4);
});
