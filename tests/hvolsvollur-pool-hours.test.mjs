import assert from "node:assert/strict";
import test from "node:test";
import { parseHvolsvollurPool, hvolsvollurVenuesForRefresh } from "../scripts/hvolsvollur-pool-hours.mjs";

const source = { url: "https://sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hvolsvelli", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08 (fresh crawl 22:22 UTC).
const page = `<main>
<h2>Sundlaugin á Hvolsvelli</h2>
<ul>
<li>Mánudaga - föstudaga 06:00 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 17:00</li>
<li>Laugardaga - sunnudaga 10:00 - 19:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Hvolsvöllur: winter week from the Suðurlíf mirror (weekends 17:00)", () => {
  assert.deepEqual(parseHvolsvollurPool(page, source, "hvolsvollur").hours[0].week,
    [I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(600, 1020), I(600, 1020)]);
  assert.ok(parseHvolsvollurPool(page, source, "hvolsvollur").exceptions.every(exception => exception.unconfirmed === true));
});

test("Hvolsvöllur: throws on the stale 15:00 weekend close", () => {
  const stale = page.replace("Laugardaga - sunnudaga 10:00 - 17:00", "Laugardaga - sunnudaga 10:00 - 15:00");
  assert.throws(() => parseHvolsvollurPool(stale, source, "hvolsvollur"), /Missing captured/);
});

test("Hvolsvöllur: refresh descriptors cover 1 pool", () => {
  assert.equal(hvolsvollurVenuesForRefresh().length, 1);
});
