import assert from "node:assert/strict";
import test from "node:test";
import { parseBlonduosPool, blonduosVenuesForRefresh } from "../scripts/blonduos-pool-hours.mjs";

const source = { url: "https://www.hunabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08 (round-1 research).
const page = `<main>
<h2>Íþróttamiðstöð Blönduóss</h2>
<ul>
<li>Mánudaga - fimmtudaga 06:30 - 22:00</li>
<li>Föstudaga 06:30 - 20:00</li>
<li>Laugardaga - sunnudaga 10:00 - 17:00</li>
<li>Mánudaga - föstudaga 08:00 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 20:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Blönduós: winter week parses, summer block is guard-only", () => {
  assert.deepEqual(parseBlonduosPool(page, source, "blonduos").hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1200), I(600, 1020), I(600, 1020)]);
  assert.ok(parseBlonduosPool(page, source, "blonduos").exceptions.every(exception => exception.unconfirmed === true));
});

test("Blönduós: throws on a changed line", () => {
  const changed = page.replace("Föstudaga 06:30 - 20:00", "Föstudaga 06:30 - 22:00");
  assert.throws(() => parseBlonduosPool(changed, source, "blonduos"), /Missing captured/);
});

test("Blönduós: refresh descriptors cover 1 pool", () => {
  assert.equal(blonduosVenuesForRefresh().length, 1);
});
