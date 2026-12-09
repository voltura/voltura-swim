import assert from "node:assert/strict";
import test from "node:test";
import { parseBlonduosPool, blonduosVenuesForRefresh } from "../scripts/blonduos-pool-hours.mjs";

const source = { url: "https://www.hunabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: plain <p>
// lines under a "Vetraropnun 2026-2027:" heading; no summer block
// is published on the page).
const page = `<main>
<h2>Íþróttamiðstöð Blönduóss</h2>
<p><strong>Vetraropnun 2026-2027:</strong></p>
<p>Mánudaga-fimmtudaga: kl. 6:30-22:00</p>
<p>Föstudaga: kl. 6:30-20:00</p>
<p>Laugardaga-sunnudaga: kl. 10:00-17:00</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Blönduós: winter week parses from live raw-HTML lines", () => {
  assert.deepEqual(parseBlonduosPool(page, source, "blonduos").hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1200), I(600, 1020), I(600, 1020)]);
  assert.ok(parseBlonduosPool(page, source, "blonduos").exceptions.every(exception => exception.unconfirmed === true));
});

test("Blönduós: throws on a changed line", () => {
  const changed = page.replace("Föstudaga: kl. 6:30-20:00", "Föstudaga: kl. 6:30-22:00");
  assert.throws(() => parseBlonduosPool(changed, source, "blonduos"), /Missing captured/);
});

test("Blönduós: refresh descriptors cover 1 pool", () => {
  assert.equal(blonduosVenuesForRefresh().length, 1);
});
