import assert from "node:assert/strict";
import test from "node:test";
import { parseFjallabyggdPool, fjallabyggdVenuesForRefresh } from "../scripts/fjallabyggd-pool-hours.mjs";

const source = { url: "https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured timetable lines, 2026-12-08 (sundlaugar.is + leika.is mirrors,
// last confirmed 14 Nov). Summer lines are guard-only.
const siglufjordur = `<main>
<h2>Sundlaugin á Siglufirði</h2>
<ul>
<li>Mánudaga 06:30 - 19:45</li>
<li>Þriðjudaga 06:30 - 08:30 og 12:00 - 19:45</li>
<li>Miðvikudaga 06:30 - 12:30 og 13:30 - 19:45</li>
<li>Fimmtudaga 06:30 - 08:30 og 13:30 - 19:45</li>
<li>Föstudaga 06:30 - 19:45</li>
<li>Laugardaga 14:00 - 18:00</li>
<li>Sunnudaga 10:00 - 14:00</li>
<li>Mánudaga - föstudaga 06:30 - 19:00</li>
<li>Laugardaga - sunnudaga 10:00 - 18:00</li>
</ul>
</main>`;

const olafsfjordur = `<main>
<h2>Sundlaugin í Ólafsfirði</h2>
<ul>
<li>Mánudaga 06:30 - 08:10, 09:10 - 12:00, 13:00 - 19:45</li>
<li>Þriðjudaga 06:30 - 19:45</li>
<li>Miðvikudaga 06:30 - 09:30, 12:00 - 19:45</li>
<li>Fimmtudaga 06:30 - 19:45</li>
<li>Föstudaga 06:30 - 08:10, 13:10 - 19:45</li>
<li>Laugardaga 10:00 - 14:00</li>
<li>Sunnudaga 14:00 - 18:00</li>
<li>Mánudaga - föstudaga 06:30 - 19:00</li>
<li>Laugardaga - sunnudaga 10:00 - 18:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Fjallabyggð: Siglufjörður school-swim windows", () => {
  assert.deepEqual(parseFjallabyggdPool(siglufjordur, source, "siglufjordur").hours[0].week,
    [I(390, 1185),
     [{ start: 390, end: 510 }, { start: 720, end: 1185 }],
     [{ start: 390, end: 750 }, { start: 810, end: 1185 }],
     [{ start: 390, end: 510 }, { start: 810, end: 1185 }],
     I(390, 1185), I(840, 1080), I(600, 840)]);
  assert.ok(parseFjallabyggdPool(siglufjordur, source, "siglufjordur").exceptions.every(exception => exception.unconfirmed === true));
});

test("Fjallabyggð: Ólafsfjörður 2026–27 table (three Monday windows)", () => {
  assert.deepEqual(parseFjallabyggdPool(olafsfjordur, source, "olafsfjordur").hours[0].week,
    [[{ start: 390, end: 490 }, { start: 550, end: 720 }, { start: 780, end: 1185 }],
     I(390, 1185),
     [{ start: 390, end: 570 }, { start: 720, end: 1185 }],
     I(390, 1185),
     [{ start: 390, end: 490 }, { start: 790, end: 1185 }],
     I(600, 840), I(840, 1080)]);
});

test("Fjallabyggð: throws on the stale 2025–26 Ólafsfjörður Monday", () => {
  const stale = olafsfjordur.replace(
    "Mánudaga 06:30 - 08:10, 09:10 - 12:00, 13:00 - 19:45",
    "Mánudaga 06:30 - 08:10 og 13:10 - 19:45");
  assert.throws(() => parseFjallabyggdPool(stale, source, "olafsfjordur"), /Missing captured/);
  assert.throws(() => parseFjallabyggdPool(siglufjordur, source, "dalvik"), /Unknown/);
});

test("Fjallabyggð: refresh descriptors cover 2 pools on one URL", () => {
  assert.equal(fjallabyggdVenuesForRefresh().length, 2);
});
