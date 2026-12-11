import assert from "node:assert/strict";
import test from "node:test";
import { parseAkureyriPool, akureyriVenuesForRefresh } from "../scripts/akureyri-pool-hours.mjs";

const source = { url: "https://www.akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shapes, fetched 2026-12-09 (curl): ONE combined hours
// table (winter label row, winter rows, summer label row, summer rows)
// under the h2 "Opnunartímar", plus a 3-column Christmas table headed
// "Afgreiðslutími um jól og áramót / Holiday opening hours".
const combinedTable = (winterLabel, winter, summerLabel, summer) => `<table>
<tr><th>${winterLabel}</th><th></th></tr>
${winter.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
<tr><th>${summerLabel}</th><th></th></tr>
${summer.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
</table>`;

const christmasTable = rows => `<table>
<tr><th>Afgreiðslutími um jól og áramót / Holiday opening hours</th><th></th><th></th></tr>
${rows.map(([is, en, time]) => `<tr><td>${is}</td><td>${en}</td><td>${time}</td></tr>`).join("")}
</table>`;

const mainChristmas = christmasTable([
  ["23. des. Þorláksmessa", "23rd December", "6:45 - 18:00"],
  ["24. des. Aðfangadagur jóla", "24th December", "6:45 - 12:00"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "11:00 - 19:00"],
  ["31. des. Gamlársdagur", "31st December", "6:45 - 12:00"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
]);

const mainPoolPage = `<main>
<h1>Sundlaug Akureyrar</h1>
<h2>Aðgengi fyrir alla</h2>
<h2>Opnunartímar</h2>
${combinedTable("Vetraropnun 29. ágúst til 30. maí", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 19:00"],
  ["Sunnudaga:", "09:00 – 19:00"],
], "Sumaropnun 31. maí til 28. ágúst", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "08:00 – 21:00"],
  ["Sunnudaga:", "08:00 – 19:30"],
])}
${mainChristmas}
</main>`;

const glerarlaugPage = `<main>
<h1>Glerárlaug</h1>
<h2>Aðgengi fyrir öll</h2>
<h2>Opnunartímar</h2>
${combinedTable("Vetraropnun 24. ágúst til 2. júní", [
  ["Mán. – föstudaga:", "6:45 – 8:00 og 16:00* – 21:00"],
  ["Laugardaga", "09:00 – 14:30"],
  ["Sunnudaga", "09:00 – 14:30"],
], "Sumaropnun 3. júní til 23. ágúst", [
  ["Mán. – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 14:30"],
  ["Sunnudaga:", "09:00 – 14:30"],
])}
<p>*Aðeins opið á útisvæði 16:00-18:00</p>
${christmasTable([
  ["23. des. Þorláksmessa", "23rd December", "6:45 - 13:00"],
  ["24. des. Aðfangadagur jóla", "24th December", "6:45 - 12:00"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "LOKAÐ"],
  ["28. desember", "28th December", "6:45 - 21:00"],
  ["29. desember", "29th December", "6:45 - 21:00"],
  ["30. desember", "30th December", "6:45 - 21:00"],
  ["31. des. Gamlársdagur", "31st December", "6:45 - 12:00"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
])}
</main>`;

const hriseyPage = `<main>
<h1>Sundlaugin í Hrísey</h1>
<h2>Aðgengismál</h2>
<h2>Opnunartímar</h2>
${combinedTable("Vetraropnun 17. ágúst til 5. júní", [
  ["Mán. – fimmtudaga:", "15:00 - 19:00"],
  ["Föstudaga", "15:00 - 18:00"],
  ["Lau. - sunnudaga", "13:00 - 16:00"],
], "Sumaropnun 6. júní til 16. ágúst", [
  ["Mán. – föstudaga:", "10:30 – 19:00"],
  ["Lau. - sunnudaga", "10:30 – 17:00"],
])}
${christmasTable([
  ["23. des. Þorláksmessa", "23rd December", "LOKAÐ"],
  ["24. des. Aðfangadagur jóla", "24th December", "LOKAÐ"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "LOKAÐ"],
  ["31. des. Gamlársdagur", "31st December", "LOKAÐ"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
])}
</main>`;

// Grímsey: no tables, no "Opnunartímar" heading — one line under
// "Opnunartími:".
const grimseyPage = `<main>
<h1>Sundlaugin í Grímsey</h1>
<p>Í Grímsey er 12,5 metra innilaug, ásamt heitum potti og köldu keri.</p>
<p>Vallargötu 611 Grímsey Sími: 461 3155</p>
<p>Verð 2026: Fullorðnir (18 ára og eldri) - 1.400 kr. Börn (6-17 ára) - 310 kr. Sjá meira í gjaldskrá</p>
<p><strong>Opnunartími:</strong></p>
<p>Alla virka daga 17.00-18.15 Lokað um helgar</p>
<p>( Sjá einnig auglýsingu í búðinni í Grímsey. )</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Akureyri main pool: winter week and the live Christmas table", () => {
  const parsed = parseAkureyriPool(mainPoolPage, source, "sundlaug-akureyrar");
  assert.deepEqual(parsed.hours[0].week,
    [I(405, 1260), I(405, 1260), I(405, 1260), I(405, 1260), I(405, 1260), I(540, 1140), I(540, 1140)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 405, end: 1080 }] },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [{ start: 660, end: 1140 }] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Akureyri Glerárlaug: starred outdoor window, published Christmas", () => {
  const parsed = parseAkureyriPool(glerarlaugPage, source, "glerarlaug");
  assert.deepEqual(parsed.hours[0].week[0], [{ start: 405, end: 480 }, { start: 1080, end: 1260 }]);
  assert.deepEqual(parsed.hours[0].week[6], [{ start: 540, end: 870 }]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 405, end: 780 }] },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [{ start: 405, end: 720 }] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
  // The stale Apr 2025 crawl's Sunday 09:00–12:00 must throw.
  const stale = glerarlaugPage.replace("09:00 – 14:30", "09:00 – 12:00");
  assert.throws(() => parseAkureyriPool(stale, source, "glerarlaug"), /Unexpected Glerárlaug/);
  // A missing footnote must throw instead of publishing the starred row.
  const noFootnote = glerarlaugPage.replace("<p>*Aðeins opið á útisvæði 16:00-18:00</p>\n", "");
  assert.throws(() => parseAkureyriPool(noFootnote, source, "glerarlaug"), /Missing Glerárlaug outdoor-area footnote/);
});

test("Akureyri Hrísey: abbreviated labels, Christmas all closed", () => {
  const parsed = parseAkureyriPool(hriseyPage, source, "sundlaugin-i-hrisey");
  assert.deepEqual(parsed.hours[0].week,
    [I(900, 1140), I(900, 1140), I(900, 1140), I(900, 1140), I(900, 1080), I(780, 960), I(780, 960)]);
  assert.equal(parsed.exceptions.length, 6);
  assert.ok(parsed.exceptions.every(exception => exception.intervals.length === 0));
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [] });
});

test("Akureyri Grímsey: one-line hours, Christmas unconfirmed", () => {
  const parsed = parseAkureyriPool(grimseyPage, source, "sundlaugin-i-grimsey");
  assert.deepEqual(parsed.hours[0].week,
    [I(1020, 1095), I(1020, 1095), I(1020, 1095), I(1020, 1095), I(1020, 1095), [], []]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
  const changed = grimseyPage.replace("17.00-18.15", "17.00-18.30");
  assert.throws(() => parseAkureyriPool(changed, source, "sundlaugin-i-grimsey"), /Missing captured/);
});

test("Akureyri: throws on a missing Christmas table and an unknown pool", () => {
  const noChristmas = mainPoolPage.replace(mainChristmas, "");
  assert.throws(() => parseAkureyriPool(noChristmas, source, "sundlaug-akureyrar"), /Expected exactly one Akureyri Christmas table/);
  assert.throws(() => parseAkureyriPool(mainPoolPage, source, "sundlaug-selfoss"), /Unknown/);
});

test("Akureyri: refresh descriptors cover 4 pools", () => {
  assert.equal(akureyriVenuesForRefresh().length, 4);
  for (const {slug,url} of akureyriVenuesForRefresh()) {
    assert.equal(url, "https://www.akureyri.is/ithrottir/sundlaugar/" + slug);
  }
});
