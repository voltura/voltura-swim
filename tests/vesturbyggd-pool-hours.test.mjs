import assert from "node:assert/strict";
import test from "node:test";
import { parseVesturbyggdPool, vesturbyggdVenuesForRefresh } from "../scripts/vesturbyggd-pool-hours.mjs";

const source = { url: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page text, 2026-12-08. The official pages list single-day
// lines ("Mánudag 08:00 – 21:00"); the summer news (12 Jun 2026) lists
// nominative lines.
const brattahlid = `<main>
<h2>Brattahlíð</h2>
<h3>Sundlaug</h3>
<ul>
<li>Mánudag 08:00 – 21:00</li>
<li>Þriðjudag 08:00 – 21:00</li>
<li>Miðvikudag 08:00 – 21:00</li>
<li>Fimmtudag 08:00 – 21:00</li>
<li>Föstudag 08:00 – 19:30</li>
<li>Laugardag 10:00 – 15:00</li>
<li>Sunnudag 10:00 – 15:00</li>
</ul>
<h3>Sumaropnun</h3>
<ul>
<li>Mánudagur 08:00 – 21:30</li>
<li>Þriðjudagur 08:00 – 21:30</li>
<li>Miðvikudagur 08:00 – 21:30</li>
<li>Fimmtudagur 08:00 – 21:30</li>
<li>Föstudagur 08:00 – 20:30</li>
<li>Laugardagur 10:00 – 18:00</li>
<li>Sunnudagur 10:00 – 18:00</li>
</ul>
</main>`;

const talknafjordur = `<main>
<h2>Íþróttamiðstöðin á Tálknafirði</h2>
<h3>Íþróttamiðstöð opnunartímar</h3>
<ul>
<li>Mánudag 08:00 – 20:00</li>
<li>Þriðjudag 08:00 – 20:00</li>
<li>Miðvikudag 08:00 – 20:00</li>
<li>Fimmtudag 08:00 – 20:00</li>
<li>Föstudag 08:00 – 19:00</li>
<li>Laugardag 10:00 – 15:00</li>
<li>Sunnudag 10:00 – 14:00</li>
</ul>
<h3>Sumaropnun</h3>
<ul>
<li>Mánudagur 08:00 – 20:00</li>
<li>Þriðjudagur 08:00 – 20:00</li>
<li>Miðvikudagur 08:00 – 20:00</li>
<li>Fimmtudagur 08:00 – 20:00</li>
<li>Föstudagur 08:00 – 20:00</li>
<li>Laugardagur 10:00 – 18:00</li>
<li>Sunnudagur 10:00 – 18:00</li>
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
  const stale = brattahlid.replace("Föstudag 08:00 – 19:30", "Föstudag 09:00 – 20:30");
  assert.throws(() => parseVesturbyggdPool(stale, source, "brattahlid"), /Missing captured/);
  assert.throws(() => parseVesturbyggdPool(brattahlid, source, "bylta"), /Unknown/);
});

test("Vesturbyggð: refresh descriptors cover 2 pools", () => {
  assert.equal(vesturbyggdVenuesForRefresh().length, 2);
});
