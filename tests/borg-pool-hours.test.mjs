import assert from "node:assert/strict";
import test from "node:test";
import { parseBorgPool, borgVenuesForRefresh } from "../scripts/borg-pool-hours.mjs";

const source = { url: "https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const page = `<main>
<h2>Sundlaug</h2>
<ul>
<li>Mánudaga - föstudaga 09:30 - 21:30</li>
<li>Laugardaga - sunnudaga 10:00 - 18:00</li>
<li>Mánudaga - föstudaga 10:00 - 21:30</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Borg (gogg.is): winter week parses, summer block is guard-only", () => {
  assert.deepEqual(parseBorgPool(page, source, "borg").hours[0].week,
    [I(570, 1290), I(570, 1290), I(570, 1290), I(570, 1290), I(570, 1290), I(600, 1080), I(600, 1080)]);
  assert.ok(parseBorgPool(page, source, "borg").exceptions.every(exception => exception.unconfirmed === true));
});

test("Borg (gogg.is): throws when the summer guard line is missing", () => {
  const noSummer = page.replace("<li>Mánudaga - föstudaga 10:00 - 21:30</li>", "");
  assert.throws(() => parseBorgPool(noSummer, source, "borg"), /Missing captured/);
  assert.throws(() => parseBorgPool(page, source, "borgarnes"), /Unknown/);
});

test("Borg (gogg.is): refresh descriptors cover 1 pool", () => {
  assert.equal(borgVenuesForRefresh().length, 1);
});
