import assert from "node:assert/strict";
import test from "node:test";
import { parseIsafjardarbaerPool, isafjardarbaerVenuesForRefresh } from "../scripts/isafjardarbaer-pool-hours.mjs";

const source = { url: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured hub page, fresh crawl 2026-12-08 22:01 UTC (exact lines).
const page = `<main>
<h2>Verðskrá</h2>
<table><tr><th>Gjaldskrá sundlauga Ísafjarðarbæjar</th><th></th></tr><tr><td>Eitt skipti</td><td>1.420 kr.</td></tr></table>
<h3>Sundlaugin á Flateyri</h3>
<p>Sundlaug (16 m), nuddpottur, útisána og heitar vaðlaugar utanhúss.</p>
<p>Símanúmer: 450 8460</p>
<h3>Opnunartímar</h3>
<p><strong>Sumaropnun, frá 2. júní:</strong></p>
<p>Virkir dagar: 10-20</p>
<p>Helgar: 10-17</p>
<p><strong>Vetraropnun, frá 23. ágúst:</strong></p>
<p>Mánudagur: Lokað, Þriðjudagur: 14-20, Miðvikudagur: 14-20, Fimmtudagur: 14-20, Föstudagur: Lokað, Laugardagur: 11-17, Sunnudagur: 11-17</p>
<p><strong>Jólaopnun 22. desember -1. janúar</strong></p>
<p>Þriðjudagur 22.des 13 - 20</p>
<p>Miðvikudagur 23.des 13 -20</p>
<p>Fimmtudagur 24.des 09 - 12 ( frítt í sund )</p>
<p>Föstudagur 25.des LOKAÐ</p>
<p>Laugardagur 26.des LOKAÐ</p>
<p>Sunnudagur 27.des 11 -17</p>
<p>Mánudagur 28.des LOKAÐ</p>
<p>Þriðjudagur 29.des 13 - 20</p>
<p>Miðvikudagur 30.des 13 - 20</p>
<p>Fimmtudagur 31.Des 09 - 12</p>
<p>Föstudagur 01. jan LOKAÐ</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>
<h3>Sundlaugin á Suðureyri</h3>
<p>Suðureyrarlaug er eina útilaug sveitarfélagsins.</p>
<p>Símanúmer: 450 8490</p>
<h3>Opnunartímar</h3>
<p><strong>Vetraropnun, frá 23. ágúst:</strong></p>
<p>Mánudagur: 17-20, Þriðjudagur: 16-19, Miðvikudagur: 13-19, Fimmtudagur: 16-19, Föstudagur: Lokað, Laugardagur: 11-17, Sunnudagur: 11-17</p>
<p><strong>Sumaropnun, frá 2. júní:</strong></p>
<p>Opið alla daga frá 11-20</p>
<p><strong>Jólaopnun 21. desember -1. janúar</strong></p>
<p>Mánudagur 21.des 17 - 20</p>
<p>Þriðjudagur 22.des 13 - 20</p>
<p>Miðvikudagur 23.des 13 -20</p>
<p>Fimmtudagur 24.des 09 - 12 ( frítt í sund )</p>
<p>Föstudagur 25.des LOKAÐ</p>
<p>Laugardagur 26.des LOKAÐ</p>
<p>Sunnudagur 27.des 11 -17</p>
<p>Mánudagur 28.des 17 - 20</p>
<p>Þriðjudagur 29.des 13 - 20</p>
<p>Miðvikudagur 30.des 13 - 20</p>
<p>Fimmtudagur 31.Des 09 - 12</p>
<p>Föstudagur 01. jan LOKAÐ</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>
<h3>Sundhöll Ísafjarðar</h3>
<p>Sundhöll Ísafjarðar er elsta laug bæjarins, 16 metra innilaug.</p>
<p>Símanúmer: 450 8480</p>
<h3>Opnunartímar</h3>
<p><strong>Sumaropnun, frá 2. júní:</strong></p>
<p>Virkir dagar: 10-21</p>
<p>Helgar: 10-17</p>
<p><strong>Vetraropnun, frá 23. ágúst:</strong></p>
<p>Mánudagur: 7-8 og 16-21</p>
<p>Þriðjudagur: 7-8 og 16-21</p>
<p>Miðvikudagur: 7-8 og 16-21</p>
<p>Fimmtudagur: 7-8 og 18-21</p>
<p>Föstudagur: 7-8 og 16-21</p>
<p>Laugardagur: 10-17</p>
<p>Sunnudagur: 10-17</p>
<p><strong>Jólaopnun 21. desember-1. janúar</strong></p>
<p>Mánudagur 21.des 7-21</p>
<p>Þriðjudagur 22.des 7-21</p>
<p>Miðvikudagur 23.des 7-21</p>
<p>Fimmtudagur 24.des 9-12 ( frítt í sund )</p>
<p>Föstudagur 25.des LOKAÐ, Laugardagur 26.des LOKAÐ, Sunnudagur 27.des 10-17, Mánudagur 28.des 7-21, Þriðjudagur 29.des 7-21, Miðvikudagur 30.des 7-21, Fimmtudagur 31.Des 9-12</p>
<p>Föstudagur 01. jan LOKAÐ</p>
<p><strong>Sánabað:</strong></p>
<p>Aðgangur að sánabaðinu í Sundhöll Ísafjarðar er takmarkaður við annan búningsklefann og er sá klefi því karla- og kvennaklefi til skiptis.</p>
<p>Kvennaklefi</p>
<p>þriðjudagar</p>
<p>fimmtudagar</p>
<p>sunnudagar</p>
<p>Karlaklefi</p>
<p>mánudagar</p>
<p>miðvikudagar</p>
<p>laugardagar</p>
<h3>Sundlaugin á Þingeyri</h3>
<p>Þingeyrarlaug er byggð árið 1995. Laugin er 16,67 m.</p>
<p>Símanúmer: 450 8470</p>
<h3>Opnunartímar</h3>
<p><strong>Sumaropnun, frá 2. júní:</strong></p>
<p>Virka daga: 8-21</p>
<p>Helgar og rauðir dagar: 10-18</p>
<p><strong>Vetraropnun, frá 1. september:</strong> Mánudaga-fimmtudaga: 08-10 og 17-21</p>
<p>Föstudaga: 08-10</p>
<p>Helgar: 10-16</p>
<p><strong>Jólaopnun 20. desember-2. janúar</strong></p>
<p>Sunnudagur 20.des 10-16</p>
<p>Mánudagur 21.des 8-11 og 17-21</p>
<p>Þriðjudagur 22.des 8-11 og 17-21</p>
<p>Miðvikudagur 23.des 8-11 og 17-21</p>
<p>Fimmtudagur 24.des 8-12 ( frítt í sund )</p>
<p>Föstudagur 25.des LOKAÐ</p>
<p>Laugardagur 26.des LOKAÐ</p>
<p>Sunnudagur 27.des 10-16</p>
<p>Mánudagur 28.des 8-11 og 17-21</p>
<p>Þriðjudagur 29.des 8-11 og 17-21</p>
<p>Miðvikudagur 30.des 8-11 og 17-21</p>
<p>Fimmtudagur 31.Des 8-12</p>
<p>Föstudagur 01. jan LOKAÐ</p>
<p>Laugardagur 2. jan 10-16</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Ísafjörður Flateyri: winter week and the full 11-row Christmas block", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-flateyri");
  assert.deepEqual(parsed.hours[0].week,
    [[], I(840, 1200), I(840, 1200), I(840, 1200), [], I(660, 1020), I(660, 1020)]);
  assert.deepEqual(parsed.exceptions.map(exception => [exception.from, exception.intervals]), [
    ["2026-12-22", [{ start: 780, end: 1200 }]],
    ["2026-12-23", [{ start: 780, end: 1200 }]],
    ["2026-12-24", [{ start: 540, end: 720 }]],
    ["2026-12-25", []],
    ["2026-12-26", []],
    ["2026-12-27", [{ start: 660, end: 1020 }]],
    ["2026-12-28", []],
    ["2026-12-29", [{ start: 780, end: 1200 }]],
    ["2026-12-30", [{ start: 780, end: 1200 }]],
    ["2026-12-31", [{ start: 540, end: 720 }]],
    ["2027-01-01", []],
  ]);
});

test("Ísafjörður Suðureyri: winter week and the 12-row Christmas block", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-sudureyri");
  assert.deepEqual(parsed.hours[0].week,
    [I(1020, 1200), I(960, 1140), I(780, 1140), I(960, 1140), [], I(660, 1020), I(660, 1020)]);
  assert.equal(parsed.exceptions.length, 12);
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [{ start: 1020, end: 1200 }] });
  assert.deepEqual(parsed.exceptions[7], { from: "2026-12-28", to: "2026-12-28", kind: "swim", intervals: [{ start: 1020, end: 1200 }] });
});

test("Ísafjörður Sundhöll: split winter days, multi-row Christmas line, sauna ignored", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundholl-isafjardar");
  const morning = { start: 420, end: 480 };
  assert.deepEqual(parsed.hours[0].week, [
    [morning, { start: 960, end: 1260 }], [morning, { start: 960, end: 1260 }],
    [morning, { start: 960, end: 1260 }], [morning, { start: 1080, end: 1260 }],
    [morning, { start: 960, end: 1260 }], I(600, 1020), I(600, 1020),
  ]);
  assert.equal(parsed.exceptions.length, 12);
  assert.deepEqual(parsed.exceptions[4], { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] });
  assert.deepEqual(parsed.exceptions[6], { from: "2026-12-27", to: "2026-12-27", kind: "swim", intervals: [{ start: 600, end: 1020 }] });
});

test("Ísafjörður Þingeyri: winter from 1 Sep, Christmas block to 2 Jan", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-thingeyri");
  const split = [{ start: 480, end: 600 }, { start: 1020, end: 1260 }];
  assert.deepEqual(parsed.hours[0].week, [split, split, split, split, [{ start: 480, end: 600 }], I(600, 960), I(600, 960)]);
  assert.equal(parsed.exceptions.length, 14);
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-20", to: "2026-12-20", kind: "swim", intervals: [{ start: 600, end: 960 }] });
  assert.deepEqual(parsed.exceptions[13], { from: "2027-01-02", to: "2027-01-02", kind: "swim", intervals: [{ start: 600, end: 960 }] });
});

test("Ísafjörður: throws on a weekday/date mismatch and a missing Christmas row", () => {
  const wrongWeekday = page.replace("Þriðjudagur 22.des 13 - 20", "Miðvikudagur 22.des 13 - 20");
  assert.throws(() => parseIsafjardarbaerPool(wrongWeekday, source, "sundlaugin-a-flateyri"), /weekday mismatch/);
  const missingRow = page.replace("<p>Þriðjudagur 29.des 13 - 20</p>\n", "");
  assert.throws(() => parseIsafjardarbaerPool(missingRow, source, "sundlaugin-a-flateyri"), /Missing Ísafjörður Christmas row: 2026-12-29/);
  assert.throws(() => parseIsafjardarbaerPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Ísafjörður: refresh descriptors cover 4 pools on one URL", () => {
  assert.equal(isafjardarbaerVenuesForRefresh().length, 4);
});
