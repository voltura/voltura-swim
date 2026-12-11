import assert from "node:assert/strict";
import test from "node:test";
import { parseSkeidgnupPool, skeidgnupVenuesForRefresh } from "../scripts/skeidgnup-pool-hours.mjs";

const source = { url: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08. Both official pages carry the hours
// as a table ("Opnunartímar | Kl").
const skeidalaug = `<main>
<h2>Skeiðalaug í Brautarholti</h2>
<table>
<tr><th>Opnunartímar</th><th>Kl</th></tr>
<tr><td>Mánudagar</td><td>16:00-22:00</td></tr>
<tr><td>Þriðjudagar</td><td>16:00-22:00</td></tr>
<tr><td>Miðvikudagar</td><td>16:00-22:00</td></tr>
<tr><td>Fimmtudagar</td><td>16:00-22:00</td></tr>
<tr><td>Föstudagar</td><td>16:00-22:00</td></tr>
<tr><td>Laugardaga</td><td>10:00-22:00</td></tr>
<tr><td>Sunnudagar</td><td>10:00-22:00</td></tr>
</table>
<p>Hætt er að selja ofan í laugina hálftíma fyrir lokun.</p>
</main>`;

const neslaug = `<main>
<h2>Neslaug í Árnesi</h2>
<h3>Vetraropnun 1. september 2026 til 31. maí 2027.</h3>
<table>
<tr><td>Laugardaga</td><td>10:00-17:00</td></tr>
<tr><td>Sunnudaga</td><td>10:00-17:00</td></tr>
</table>
<p>Hætt er að selja ofan í laugina hálftíma fyrir lokun.</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Skeiða- og Gnúpverjahreppur: Skeiðalaug week from the table", () => {
  assert.deepEqual(parseSkeidgnupPool(skeidalaug, source, "skeidalaug").hours[0].week,
    [I(960, 1320), I(960, 1320), I(960, 1320), I(960, 1320), I(960, 1320), I(600, 1320), I(600, 1320)]);
  assert.ok(parseSkeidgnupPool(skeidalaug, source, "skeidalaug").exceptions.every(exception => exception.unconfirmed === true));
});

test("Skeiða- og Gnúpverjahreppur: Neslaug weekends only in winter", () => {
  const spring = { ...source, checkedAt: "2027-05-30T12:00:00Z" };
  const { hours: [swim, entry] } = parseSkeidgnupPool(neslaug, spring, "neslaug");
  assert.deepEqual(swim.week, [[], [], [], [], [], I(600, 1020), I(600, 1020)]);
  assert.deepEqual(entry.week, [[], [], [], [], [], I(600, 990), I(600, 990)]);
  assert.equal(entry.validTo, "2027-05-31");
  assert.throws(() => parseSkeidgnupPool(neslaug, { ...spring, checkedAt: "2027-06-01T12:00:00Z" }, "neslaug"), /outside its published dates/);
});

test("Skeiða- og Gnúpverjahreppur: throws on a changed table row or season", () => {
  const changed = skeidalaug.replace("<td>16:00-22:00</td>", "<td>16:00-21:00</td>");
  assert.throws(() => parseSkeidgnupPool(changed, source, "skeidalaug"), /Missing captured/);
  const wrongSeason = neslaug.replace("1. september 2026 til 31. maí 2027", "1. september 2025 til 31. maí 2026");
  assert.throws(() => parseSkeidgnupPool(wrongSeason, source, "neslaug"), /Missing captured/);
  assert.throws(() => parseSkeidgnupPool(skeidalaug.replace("hálftíma", "klukkustund"), source, "skeidalaug"), /Missing captured/);
  assert.throws(() => parseSkeidgnupPool(skeidalaug, source, "neslaug-arnesi"), /Unknown/);
});

test("Skeiða- og Gnúpverjahreppur: refresh descriptors cover 2 pools", () => {
  assert.equal(skeidgnupVenuesForRefresh().length, 2);
});
