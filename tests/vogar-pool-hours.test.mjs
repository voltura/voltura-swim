import assert from "node:assert/strict";
import test from "node:test";
import { parseVogarPool, vogarVenuesForRefresh } from "../scripts/vogar-pool-hours.mjs";

const source = { url: "https://vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const page = `<main>
<h2>Íþróttamiðstöð og sundlaug</h2>
<ul>
<li>Mánudaga - föstudaga 06:15 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 16:00</li>
<li>GYM Heilsa 06:00 - 21:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Vogar: pool week parses (gym line is not pool hours)", () => {
  assert.deepEqual(parseVogarPool(page, source, "vogar").hours[0].week,
    [I(375, 1260), I(375, 1260), I(375, 1260), I(375, 1260), I(375, 1260), I(600, 960), I(600, 960)]);
  assert.ok(parseVogarPool(page, source, "vogar").exceptions.every(exception => exception.unconfirmed === true));
});

test("Vogar: throws on a changed opening time", () => {
  const changed = page.replace("06:15 - 21:00", "06:30 - 21:00");
  assert.throws(() => parseVogarPool(changed, source, "vogar"), /Missing captured/);
});

test("Vogar: refresh descriptors cover 1 pool", () => {
  assert.equal(vogarVenuesForRefresh().length, 1);
});
