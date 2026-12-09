import assert from "node:assert/strict";
import test from "node:test";
import { parseMosfellsbaerPool, mosfellsbaerVenuesForRefresh } from "../scripts/mosfellsbaer-pool-hours.mjs";

const source = { url: "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: one combined
// line per pool; Lágafellslaug carries the desk note in parentheses,
// Varmárlaug a "Vetraropnun" prefix).
const page = `<main>
<h2>Sundlaugar</h2>
<h3>Lágafellslaug</h3>
<p>Mán. – fös. kl. 6:30 – 22:00 (afgreiðslan er opin til kl. 22:30) Lau. – sun. kl. 08:00 – 21:00</p>
<h3>Varmárlaug</h3>
<p>Vetraropnun Mán. – fös. kl. 06:30 – 08:00 og 15:00 – 21:30 Lau. kl. 08:00 – 17:00 Sun. kl. 08:00 – 16:00</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Mosfellsbær: Lágafellslaug weekend 21:00 and Varmárlaug split weekdays", () => {
  assert.deepEqual(parseMosfellsbaerPool(page, source, "lagafellslaug").hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(480, 1260), I(480, 1260)]);
  assert.deepEqual(parseMosfellsbaerPool(page, source, "varmarlaug").hours[0].week,
    [[{ start: 390, end: 480 }, { start: 900, end: 1290 }], [{ start: 390, end: 480 }, { start: 900, end: 1290 }],
     [{ start: 390, end: 480 }, { start: 900, end: 1290 }], [{ start: 390, end: 480 }, { start: 900, end: 1290 }],
     [{ start: 390, end: 480 }, { start: 900, end: 1290 }], I(480, 1020), I(480, 960)]);
  assert.ok(parseMosfellsbaerPool(page, source, "lagafellslaug").exceptions.every(exception => exception.unconfirmed === true));
});

test("Mosfellsbær: throws on the stale 19:00 weekend close", () => {
  const stale = page.replace("Lau. – sun. kl. 08:00 – 21:00", "Lau. – sun. kl. 08:00 – 19:00");
  assert.throws(() => parseMosfellsbaerPool(stale, source, "lagafellslaug"), /Missing captured/);
  assert.throws(() => parseMosfellsbaerPool(page, source, "sundlaug-arborg"), /Unknown/);
});

test("Mosfellsbær: refresh descriptors cover 2 pools on one URL", () => {
  assert.equal(mosfellsbaerVenuesForRefresh().length, 2);
});
