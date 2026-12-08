import assert from "node:assert/strict";
import test from "node:test";
import { parseOlfusPool, olfusVenuesForRefresh } from "../scripts/olfus-pool-hours.mjs";

const source = { url: "https://www.olfus.is/is/thjonusta/tomstundastarf/sundlaug-thorlakshafnar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const page = `<main>
<h2>Sundlaug Þorlákshafnar</h2>
<ul>
<li>Mánudaga - föstudaga 07:00 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 17:00</li>
<li>Laugardaga - sunnudaga 10:00 - 18:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Ölfus: Þorlákshöfn winter week and published Christmas table", () => {
  const parsed = parseOlfusPool(page, source, "thorlakshofn");
  assert.deepEqual(parsed.hours[0].week,
    [I(420, 1260), I(420, 1260), I(420, 1260), I(420, 1260), I(420, 1260), I(600, 1020), I(600, 1020)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: I(420, 900) },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(540, 720) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(540, 720) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Ölfus: throws on a changed line", () => {
  const changed = page.replace("Laugardaga - sunnudaga 10:00 - 17:00", "Laugardaga - sunnudaga 10:00 - 18:00");
  assert.throws(() => parseOlfusPool(changed, source, "thorlakshofn"), /Missing captured/);
});

test("Ölfus: refresh descriptors cover 1 pool", () => {
  assert.equal(olfusVenuesForRefresh().length, 1);
});
