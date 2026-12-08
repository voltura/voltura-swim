import assert from "node:assert/strict";
import test from "node:test";
import { parseReykjanesbaerPool, reykjanesbaerVenuesForRefresh } from "../scripts/reykjanesbaer-pool-hours.mjs";

const source = { url: "https://reykjanesbaer.is/mannlif/sundlaugar/vatnaverold", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const vatnaverold = `<main>
<h2>Vatnaveröld</h2>
<ul>
<li>Mánudaga - föstudaga 06:30 - 21:30</li>
<li>Laugardaga - sunnudaga 09:00 - 18:00</li>
</ul>
</main>`;

const stapalaug = `<main>
<h2>Stapalaug</h2>
<ul>
<li>Mánudaga - föstudaga 15:00 - 21:30</li>
<li>Laugardaga - sunnudaga 09:00 - 18:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Reykjanesbær: Vatnaveröld week and published Christmas rules", () => {
  const parsed = parseReykjanesbaerPool(vatnaverold, source, "vatnaverold");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1290), I(390, 1290), I(390, 1290), I(390, 1290), I(390, 1290), I(540, 1080), I(540, 1080)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(390, 690) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: I(540, 1020) },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(390, 690) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Reykjanesbær: Stapalaug week, Christmas unconfirmed", () => {
  const parsed = parseReykjanesbaerPool(stapalaug, source, "stapalaug");
  assert.deepEqual(parsed.hours[0].week,
    [I(900, 1290), I(900, 1290), I(900, 1290), I(900, 1290), I(900, 1290), I(540, 1080), I(540, 1080)]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Reykjanesbær: throws on a changed line and an unknown pool", () => {
  const changed = vatnaverold.replace("06:30 - 21:30", "06:30 - 21:00");
  assert.throws(() => parseReykjanesbaerPool(changed, source, "vatnaverold"), /Missing captured/);
  assert.throws(() => parseReykjanesbaerPool(vatnaverold, source, "njarðvikur"), /Unknown/);
});

test("Reykjanesbær: refresh descriptors cover 2 pools", () => {
  assert.equal(reykjanesbaerVenuesForRefresh().length, 2);
});
