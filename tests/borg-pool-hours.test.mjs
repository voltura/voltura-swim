import assert from "node:assert/strict";
import test from "node:test";
import { parseBorgPool, borgVenuesForRefresh } from "../scripts/borg-pool-hours.mjs";

const source = { url: "https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: one <p> per
// season, season label + both day-groups, <br>-separated).
const page = `<main>
<h2>Sundlaug</h2>
<p><strong>Vetraropnun<br></strong>18. ágúst – 1. júní<br>Mánudaga – föstudaga kl. 9:30-21:30<br>Laugardaga og sunnudaga&nbsp;kl. 10:00-18:00</p>
<p><strong>Sumaropnun<br></strong>1. júní - 18. ágúst<br>Mánudaga - föstudaga kl. 10:00 - 21:30<br>Laugardaga og sunnudaga 10:00 - 18:00</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Borg (gogg.is): winter week parses, summer block is guard-only", () => {
  assert.deepEqual(parseBorgPool(page, source, "borg").hours[0].week,
    [I(570, 1290), I(570, 1290), I(570, 1290), I(570, 1290), I(570, 1290), I(600, 1080), I(600, 1080)]);
  assert.ok(parseBorgPool(page, source, "borg").exceptions.every(exception => exception.unconfirmed === true));
});

test("Borg (gogg.is): throws when the summer guard line is missing", () => {
  const noSummer = page.replace("1. júní - 18. ágúst", "1. júní - 19. ágúst");
  assert.throws(() => parseBorgPool(noSummer, source, "borg"), /Missing captured/);
  assert.throws(() => parseBorgPool(page, source, "borgarnes"), /Unknown/);
});

test("Borg (gogg.is): refresh descriptors cover 1 pool", () => {
  assert.equal(borgVenuesForRefresh().length, 1);
});
