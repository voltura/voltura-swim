import assert from "node:assert/strict";
import test from "node:test";
import { parseBorgarbyggdPool, borgarbyggdVenuesForRefresh } from "../scripts/borgarbyggd-pool-hours.mjs";

const source = { url: "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08.
const page = `<main>
<h2>Sundlaugar</h2>
<h3>Sundlaug Borgarness</h3>
<ul>
<li>Mánudaga - föstudaga 06:30 - 22:00</li>
<li>Laugardaga - sunnudaga 09:00 - 18:00</li>
</ul>
<h3>Kleppjárnsreykir</h3>
<ul><li>Alla daga 09:00 - 18:00</li></ul>
<h3>Varmaland</h3>
<ul><li>Alla daga 12:00 - 20:00</li></ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Borgarbyggð: Borgarnes indoor and outdoor share the captured week", () => {
  const week = [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(540, 1080), I(540, 1080)];
  assert.deepEqual(parseBorgarbyggdPool(page, source, "borgarnes-indoor").hours[0].week, week);
  assert.deepEqual(parseBorgarbyggdPool(page, source, "borgarnes-outdoor").hours[0].week, week);
  assert.ok(parseBorgarbyggdPool(page, source, "borgarnes-indoor").exceptions.every(exception => exception.unconfirmed === true));
});

test("Borgarbyggð: summer-only pools are closed in the winter edition", () => {
  const closed = [[], [], [], [], [], [], []];
  const klepp = parseBorgarbyggdPool(page, source, "kleppjarnsreykir");
  assert.deepEqual(klepp.hours[0].week, closed);
  assert.match(klepp.hours[0].notes.join(" "), /Summer-only pool, daily 09:00-18:00/);
  const varm = parseBorgarbyggdPool(page, source, "varmaland");
  assert.deepEqual(varm.hours[0].week, closed);
  assert.match(varm.hours[0].notes.join(" "), /Summer-only pool, daily 12:00-20:00/);
});

test("Borgarbyggð: throws on a changed line and an unknown pool", () => {
  const changed = page.replace("06:30 - 22:00", "06:00 - 22:00");
  assert.throws(() => parseBorgarbyggdPool(changed, source, "borgarnes-indoor"), /Missing captured/);
  const changedSummer = page.replace("Alla daga 12:00 - 20:00", "Alla daga 12:00 - 19:00");
  assert.throws(() => parseBorgarbyggdPool(changedSummer, source, "varmaland"), /Missing captured/);
  assert.throws(() => parseBorgarbyggdPool(page, source, "hvolsvollur"), /Unknown/);
});

test("Borgarbyggð: refresh descriptors cover 4 pools on one URL", () => {
  assert.equal(borgarbyggdVenuesForRefresh().length, 4);
});
