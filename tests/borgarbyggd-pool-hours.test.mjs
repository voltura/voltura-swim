import assert from "node:assert/strict";
import test from "node:test";
import { parseBorgarbyggdPool, borgarbyggdVenuesForRefresh } from "../scripts/borgarbyggd-pool-hours.mjs";

const source = { url: "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: <li> lines
// under per-pool <h3> headings).
const page = `<main>
<h2>Sundlaugar</h2>
<h3>Opnunartímar í Borgarnesi:</h3>
<ul>
<li>Útisundlaug<strong>: </strong>Mánudaga – föstudaga: 06:30 – 22:00, Laugar – og sunnudaga: 09:00 – 18:00.</li>
<li>Innisundlaug: Mánudaga – föstudaga: 06:30 – 22:00, Laugar – og sunnudaga: 09:00 – 18:00.</li>
</ul>
<h3>Opnunartímar á Kleppjárnsreykjum:</h3>
<ul><li>Sumaropnun 7. júní – 14. ágúst.&nbsp;&nbsp;Alla daga frá 09:00 – 18:00.</li></ul>
<h3>Opnunartímar á Varmalandi:</h3>
<ul>
<li>Sumaropnun 10. júní – 17. ágúst-&nbsp;Alla daga frá 12:00 – 20:00.</li>
<li>vetrarlokun frá 18. ágúst til júní 2027.</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Borgarbyggð: Borgarnes indoor and outdoor share the captured week", () => {
  const week = [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(540, 1080), I(540, 1080)];
  assert.deepEqual(parseBorgarbyggdPool(page, source, "borgarnes-indoor").hours[0].week, week);
  assert.deepEqual(parseBorgarbyggdPool(page, source, "borgarnes-outdoor").hours[0].week, week);
  assert.ok(parseBorgarbyggdPool(page, source, "borgarnes-indoor").exceptions.every(exception => exception.unconfirmed === true));
});

test("Borgarbyggð: only the explicit Varmaland winter closure is published", () => {
  const closed = [[], [], [], [], [], [], []];
  assert.throws(() => parseBorgarbyggdPool(page, source, "kleppjarnsreykir"), /no confirmed winter programme/);
  const varm = parseBorgarbyggdPool(page, source, "varmaland");
  assert.deepEqual(varm.hours[0].week, closed);
  assert.match(varm.hours[0].notes.join(" "), /Summer-only pool, daily 12:00-20:00/);
  const summerOnly = page.replace("<li>vetrarlokun frá 18. ágúst til júní 2027.</li>", "");
  assert.throws(() => parseBorgarbyggdPool(summerOnly, source, "varmaland"), /Missing explicit Varmaland winter closure/);
});

test("Borgarbyggð: throws on a changed line and an unknown pool", () => {
  const changed = page.replaceAll("06:30 – 22:00", "06:00 – 22:00");
  assert.throws(() => parseBorgarbyggdPool(changed, source, "borgarnes-indoor"), /Missing captured/);
  const changedSummer = page.replace("Alla daga frá 12:00 – 20:00", "Alla daga frá 12:00 – 19:00");
  assert.throws(() => parseBorgarbyggdPool(changedSummer, source, "varmaland"), /Missing captured/);
  assert.throws(() => parseBorgarbyggdPool(page, source, "hvolsvollur"), /Unknown/);
});

test("Borgarbyggð: refresh descriptors cover 4 pools on one URL", () => {
  assert.equal(borgarbyggdVenuesForRefresh().length, 4);
});
