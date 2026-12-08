import assert from "node:assert/strict";
import test from "node:test";
import { parseBolungarvikPool, bolungarvikVenuesForRefresh } from "../scripts/bolungarvik-pool-hours.mjs";

const source = { url: "https://www.bolungarvik.is/opnunartimar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08 (round-1 research; all three official
// pages agree).
const page = `<main>
<h2>Sundlaug Bolungarvíkur</h2>
<ul>
<li>Mánudaga - föstudaga 06:00 - 21:00</li>
<li>Laugardaga - sunnudaga 10:00 - 18:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Bolungarvík: weekday close is 21:00 (official), not 22:00", () => {
  assert.deepEqual(parseBolungarvikPool(page, source, "bolungarvik").hours[0].week,
    [I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(600, 1080), I(600, 1080)]);
  assert.ok(parseBolungarvikPool(page, source, "bolungarvik").exceptions.every(exception => exception.unconfirmed === true));
});

test("Bolungarvík: throws on the tourism-mirror 22:00 close", () => {
  const mirror = page.replace("06:00 - 21:00", "06:00 - 22:00");
  assert.throws(() => parseBolungarvikPool(mirror, source, "bolungarvik"), /Missing captured/);
});

test("Bolungarvík: refresh descriptors cover 1 pool", () => {
  assert.equal(bolungarvikVenuesForRefresh().length, 1);
});
