import assert from "node:assert/strict";
import test from "node:test";
import { parseNordurthingPool, nordurthingVenuesForRefresh } from "../scripts/nordurthing-pool-hours.mjs";

const source = { url: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const husavik = `<main>
<h2>Sundlaug Húsavíkur</h2>
<ul>
<li>Mánudaga - fimmtudaga 07:15 - 20:15</li>
<li>Föstudaga 07:15 - 17:45</li>
<li>Laugardaga - sunnudaga 10:00 - 16:15</li>
</ul>
</main>`;

const raufarhofn = `<main>
<h2>Sundlaug Raufarhafnar</h2>
<ul>
<li>Mánudaga, miðvikudaga og föstudaga 17:00 - 19:00</li>
<li>Þriðjudaga Lokað</li>
<li>Fimmtudaga Lokað</li>
<li>Laugardaga 14:00 - 16:30</li>
<li>Sunnudaga Lokað</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Norðurþing: Húsavík 2026 week (weekends 16:15, not 17:00/17:15)", () => {
  assert.deepEqual(parseNordurthingPool(husavik, source, "husavik").hours[0].week,
    [I(435, 1215), I(435, 1215), I(435, 1215), I(435, 1215), I(435, 1065), I(600, 975), I(600, 975)]);
  assert.ok(parseNordurthingPool(husavik, source, "husavik").exceptions.every(exception => exception.unconfirmed === true));
});

test("Norðurþing: Raufarhöfn Mon/Wed/Fri evenings + Saturday", () => {
  assert.deepEqual(parseNordurthingPool(raufarhofn, source, "raufarhofn").hours[0].week,
    [I(1020, 1140), [], I(1020, 1140), [], I(1020, 1140), I(840, 990), []]);
});

test("Norðurþing: throws on the stale summer weekend close", () => {
  const stale = husavik.replace("Laugardaga - sunnudaga 10:00 - 16:15", "Laugardaga - sunnudaga 10:00 - 17:00");
  assert.throws(() => parseNordurthingPool(stale, source, "husavik"), /Missing captured/);
  assert.throws(() => parseNordurthingPool(husavik, source, "lundur"), /Unknown/);
});

test("Norðurþing: refresh descriptors cover 2 pools", () => {
  assert.equal(nordurthingVenuesForRefresh().length, 2);
});
