import assert from "node:assert/strict";
import test from "node:test";
import { parseVesturbyggdPool, vesturbyggdVenuesForRefresh } from "../scripts/vesturbyggd-pool-hours.mjs";

const source = { url: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shapes, 2026-12-09 (live raw HTML: per-day <li>
// rows in the "Sundlaug" opening-hours tooltip; summer hours are NOT
// on the pages — they live only in municipal news — so no summer
// block is asserted).
const brattahlid = `<main>
<h2>Brattahlíð</h2>
<h3>Sundlaug</h3>
<ul class="opening_hours">
<li><span>Mánudag</span><span class="hours">08:00 – 21:00</span></li>
<li><span>Þriðjudag</span><span class="hours">08:00 – 21:00</span></li>
<li><span>Miðvikudag</span><span class="hours">08:00 – 21:00</span></li>
<li><span>Fimmtudag</span><span class="hours">08:00 – 21:00</span></li>
<li><span>Föstudag</span><span class="hours">08:00 – 19:30</span></li>
<li><span>Laugardag</span><span class="hours">10:00 – 15:00</span></li>
<li><span>Sunnudag</span><span class="hours">10:00 – 15:00</span></li>
</ul>
</main>`;

const talknafjordur = `<main>
<h2>Íþróttamiðstöðin á Tálknafirði</h2>
<h3>Sundlaug</h3>
<ul class="opening_hours">
<li><span>Mánudag</span><span class="hours">08:00 – 20:00</span></li>
<li><span>Þriðjudag</span><span class="hours">08:00 – 20:00</span></li>
<li><span>Miðvikudag</span><span class="hours">08:00 – 20:00</span></li>
<li><span>Fimmtudag</span><span class="hours">08:00 – 20:00</span></li>
<li><span>Föstudag</span><span class="hours">08:00 – 19:00</span></li>
<li><span>Laugardag</span><span class="hours">10:00 – 15:00</span></li>
<li><span>Sunnudag</span><span class="hours">10:00 – 14:00</span></li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Vesturbyggð: Brattahlíð winter week from single-day lines", () => {
  assert.deepEqual(parseVesturbyggdPool(brattahlid, source, "brattahlid").hours[0].week,
    [I(480, 1260), I(480, 1260), I(480, 1260), I(480, 1260), I(480, 1170), I(600, 900), I(600, 900)]);
  assert.ok(parseVesturbyggdPool(brattahlid, source, "brattahlid").exceptions.every(exception => exception.unconfirmed === true));
});

test("Vesturbyggð: Tálknafjörður winter week (Fri 19:00, Sun 14:00)", () => {
  assert.deepEqual(parseVesturbyggdPool(talknafjordur, source, "talknafjordur").hours[0].week,
    [I(480, 1200), I(480, 1200), I(480, 1200), I(480, 1200), I(480, 1140), I(600, 900), I(600, 840)]);
});

test("Vesturbyggð: throws on the stale Friday close and an unknown pool", () => {
  const stale = brattahlid.replace('<span>Föstudag</span><span class="hours">08:00 – 19:30</span>', '<span>Föstudag</span><span class="hours">09:00 – 20:30</span>');
  assert.throws(() => parseVesturbyggdPool(stale, source, "brattahlid"), /Missing captured/);
  assert.throws(() => parseVesturbyggdPool(brattahlid, source, "bylta"), /Unknown/);
});

test("Vesturbyggð: refresh descriptors cover two pools and one facility entry", () => {
  assert.equal(vesturbyggdVenuesForRefresh().length, 3);
});
