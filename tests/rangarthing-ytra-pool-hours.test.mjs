import assert from "node:assert/strict";
import test from "node:test";
import { parseRangarthingYtraPool, rangarthingYtraVenuesForRefresh } from "../scripts/rangarthing-ytra-pool-hours.mjs";

const source = { url: "https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const hella = `<main>
<h2>Sundlaugin Hellu</h2>
<ul>
<li>Mánudaga - föstudaga 06:30 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 16:00</li>
<li>Laugardaga - sunnudaga 10:00 - 19:00</li>
</ul>
</main>`;

const laugaland = `<main>
<h2>Sundlaugin Laugalandi</h2>
<ul>
<li>Mánudaga Lokað</li>
<li>Þriðjudaga 15:00 - 19:00</li>
<li>Miðvikudaga Lokað</li>
<li>Fimmtudaga 15:00 - 19:00</li>
<li>Föstudaga Lokað</li>
<li>Laugardaga Lokað</li>
<li>Sunnudaga Lokað</li>
<li>Föstudaga 14:00 - 21:00</li>
<li>Laugardaga 10:00 - 19:00</li>
<li>Sunnudaga 10:00 - 15:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Rangárþing ytra: Hellu winter week and published Christmas rules", () => {
  const parsed = parseRangarthingYtraPool(hella, source, "hella");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), I(600, 960), I(600, 960)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(390, 660) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(390, 660) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Rangárþing ytra: Laugaland Tue/Thu only in winter", () => {
  const parsed = parseRangarthingYtraPool(laugaland, source, "laugaland");
  assert.deepEqual(parsed.hours[0].week,
    [[], I(900, 1140), [], I(900, 1140), [], [], []]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Rangárþing ytra: throws on the school-site 20:00 close", () => {
  const changed = laugaland.replace("Þriðjudaga 15:00 - 19:00", "Þriðjudaga 15:00 - 20:00");
  assert.throws(() => parseRangarthingYtraPool(changed, source, "laugaland"), /Missing captured/);
  assert.throws(() => parseRangarthingYtraPool(hella, source, "hvolsvollur"), /Unknown/);
});

test("Rangárþing ytra: refresh descriptors cover 2 pools", () => {
  assert.equal(rangarthingYtraVenuesForRefresh().length, 2);
});
