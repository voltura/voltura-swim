import assert from "node:assert/strict";
import test from "node:test";
import { parseRangarthingYtraPool, rangarthingYtraVenuesForRefresh } from "../scripts/rangarthing-ytra-pool-hours.mjs";

const source = { url: "https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi", checkedAt: "2026-12-08T10:00:00Z" };

// The municipal listing places Hellu and Laugaland in separate sections.
const hella = `<main>
<h2>Sundlaugin Hellu</h2>
<p>Sumaropnun frá 23. maí–16. ágúst 2026</p>
<p>Vetraropnun: Frá 17. ágúst - 22. maí. Virka daga: 06:30 - 21:00 Helgar: 10:00 - 16:00</p>
<p>Lokað jóladag, annan í jólum og nýársdag.</p>
<p>Þegar aðfangadag og gamlársdag ber upp á virkan dag er opið frá kl. 06:30–11:00.</p>
<h2>Sundlaugin Laugalandi</h2>
</main>`;

const laugaland = `<main>
<h2>Opnunartími</h2>
<h3>Sumaropnun 2026</h3>
<ul>
<li>Föstudagar: 14:00 – 21:00</li>
<li>Laugardagar: 10:00 – 19:00</li>
<li>Sunnudagar: 10:00 – 15:00</li>
</ul>
<h3>Vetraropnun 2026-2027</h3>
<ul>
<li>Þriðjudagar 15:00 - 19:00</li>
<li>Fimmtudagar 15:00-19:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Rangárþing ytra: Hellu winter week and published Christmas rules", () => {
  const parsed = parseRangarthingYtraPool(hella, source, "hella");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), I(600, 960), I(600, 960)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(390, 660) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(390, 660) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Rangárþing ytra: Laugaland Tue/Thu only in winter", () => {
  const parsed = parseRangarthingYtraPool(laugaland, source, "laugaland");
  assert.deepEqual(parsed.hours[0].week,
    [[], I(900, 1140), [], I(900, 1140), [], [], []]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Rangárþing ytra: throws on the school-site 20:00 close", () => {
  const changed = laugaland.replace("Þriðjudagar 15:00 - 19:00", "Þriðjudagar 15:00 - 20:00");
  assert.throws(() => parseRangarthingYtraPool(changed, source, "laugaland"), /Missing captured/);
  assert.throws(() => parseRangarthingYtraPool(hella, source, "hvolsvollur"), /Unknown/);
});

test("Rangárþing ytra: throws when Hellu winter hours change", () => {
  const changed = hella.replace("Helgar: 10:00 - 16:00", "Helgar: 10:00 - 17:00");
  assert.throws(() => parseRangarthingYtraPool(changed, source, "hella"), /Missing captured/);
  const changedHoliday = hella.replace("06:30–11:00", "06:30–12:00");
  assert.throws(() => parseRangarthingYtraPool(changedHoliday, source, "hella"), /Missing captured/);
});

test("Rangárþing ytra: refresh descriptors cover 2 pools", () => {
  assert.equal(rangarthingYtraVenuesForRefresh().length, 2);
});
