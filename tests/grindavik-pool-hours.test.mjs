import assert from "node:assert/strict";
import test from "node:test";
import { parseGrindavikPool, grindavikVenuesForRefresh } from "../scripts/grindavik-pool-hours.mjs";

const source = { url: "https://grindavik.is/ithrottamannvirki", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08 (18 Nov 2026 news).
const page = `<main>
<h2>Íþróttamannvirki</h2>
<ul>
<li>Mánudaga 14:00 - 21:00</li>
<li>Þriðjudaga 08:00 - 18:00</li>
<li>Miðvikudaga 08:00 - 21:00</li>
<li>Fimmtudaga 08:00 - 18:00</li>
<li>Föstudaga 08:00 - 18:00</li>
<li>Laugardaga 12:00 - 17:00</li>
<li>Sunnudaga Lokað</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Grindavík: irregular week, Sunday closed", () => {
  assert.deepEqual(parseGrindavikPool(page, source, "grindavik").hours[0].week,
    [I(840, 1260), I(480, 1080), I(480, 1260), I(480, 1080), I(480, 1080), I(720, 1020), []]);
  assert.ok(parseGrindavikPool(page, source, "grindavik").exceptions.every(exception => exception.unconfirmed === true));
});

test("Grindavík: throws on the September short-hours variant", () => {
  const stale = page.replace("Þriðjudaga 08:00 - 18:00", "Þriðjudaga 08:00 - 13:00");
  assert.throws(() => parseGrindavikPool(stale, source, "grindavik"), /Missing captured/);
});

test("Grindavík: refresh descriptors cover 1 pool", () => {
  assert.equal(grindavikVenuesForRefresh().length, 1);
});
