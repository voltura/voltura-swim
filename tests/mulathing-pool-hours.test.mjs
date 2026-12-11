import assert from "node:assert/strict";
import test from "node:test";
import { parseMulathingPool, mulathingVenuesForRefresh } from "../scripts/mulathing-pool-hours.mjs";
import { assertVisibleIcelandHoursDocument } from "../scripts/iceland-operating-notices.mjs";

const source = { url: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod", checkedAt: "2026-12-08T10:00:00Z" };

const section = (seasonLabel, lines) => `<p><strong>${seasonLabel}</strong></p><ul>${lines.map(line => `<li>${line}</li>`).join("")}</ul>`;

// Captured page text, 2026-12-08 (page updated 08 Sep 2026).
const page = `<main>
<h2>Íþróttamiðstöðin og sundlaugin á Djúpavogi</h2>
<h3>Opnunartími</h3>
${section("Vetraropnun, 1. september til 15. júní", ["Virka daga: kl. 7:00 - 20:15", "Laugardaga: kl. 11:00 - 15:00", "Lokað á sunnudögum"])}
${section("Sumaropnun, 15. júní til 31. ágúst", ["Virka daga: kl. 7:00 - 20:15", "Laugardaga: kl. 10:00 - 18:00", "Sunnudaga: kl. 10:00 - 18:00"])}
<h2>Íþróttamiðstöðin, sundlaugin og Héraðsþrek á Egilsstöðum</h2>
<h3>Opnunartími Sundlaug</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Virka daga: kl. 6:30 - 20:30", "Helgar: kl. 9:00 - 17:00"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 6:30 - 21:30", "Helgar: kl. 9:00 - 17:00"])}
<h3>Opnunartími Héraðsþrek</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Mánudaga - fimmtudaga: kl. 6:30 - 22:00", "Föstudaga: kl. 6:30 - 20:30", "Helgar: kl. 9:00 - 17:00"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 6:30 - 21:30", "Helgar: kl. 9:00 - 17:00"])}
<h2>Sundhöll Seyðisfjarðar</h2>
<h3>Opnunartími</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Mánudaga, miðvikudaga og föstudaga: kl. 7:00 - 11:00 og 16:00 - 20:00", "Þriðjudaga og fimmtudaga: kl. 7:00 - 11:00", "Laugardaga: kl. 11:00 - 14:00", "Sunnudaga: Lokað"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 7:00 - 11:00 og 16:00 - 20:00", "Laugardaga: kl. 11:00 - 14:00", "Sunnudaga: Lokað"])}
<h2>Íþróttamiðstöðin Seyðisfirði</h2>
<p>Íþróttamiðstöðin er á Austurvegi 4. Hér er íþróttasalur og líkamsrækt — ekki sundlaug.</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Múlaþing: all three pools parse with captured winter weeks", () => {
  const djupivogur = parseMulathingPool(page, source, "djupivogur");
  assert.deepEqual(djupivogur.hours[0].week, [I(420, 1215), I(420, 1215), I(420, 1215), I(420, 1215), I(420, 1215), I(660, 900), []]);
  assert.equal(djupivogur.hours[0].label, "Opnunartími");
  assert.ok(djupivogur.exceptions.every(exception => exception.unconfirmed === true));

  const egilsstadir = parseMulathingPool(page, source, "egilsstadir");
  assert.deepEqual(egilsstadir.hours[0].week, [I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(540, 1020), I(540, 1020)]);
  // Gym hours are asserted, not emitted: only the swim timetable is returned.
  assert.equal(egilsstadir.hours.length, 1);
  assert.equal(egilsstadir.hours[0].label, "Opnunartími Sundlaug");

  const seydisfjordur = parseMulathingPool(page, source, "seydisfjordur-sundholl");
  const morning = { start: 420, end: 660 };
  const evening = { start: 960, end: 1200 };
  assert.deepEqual(seydisfjordur.hours[0].week, [
    [morning, evening], [morning], [morning, evening],
    [morning], [morning, evening], [{ start: 660, end: 840 }], [],
  ]);
});

test("Múlaþing: a changed gym block throws (asserted, not emitted)", () => {
  const changedGym = page.replace("Mánudaga - fimmtudaga: kl. 6:30 - 22:00", "Mánudaga - fimmtudaga: kl. 6:30 - 21:00");
  assert.throws(() => parseMulathingPool(changedGym, source, "egilsstadir"), /gym hours changed/);
});

test("Múlaþing: throws on a missing winter season and an incomplete week", () => {
  const noWinter = page.replace("Vetraropnun, 1. september til 15. júní", "Haustopnun, 1. september til 15. júní");
  assert.throws(() => parseMulathingPool(noWinter, source, "djupivogur"), /Missing/);
  const missingDay = page.replace("<li>Lokað á sunnudögum</li>", "");
  assert.throws(() => parseMulathingPool(missingDay, source, "djupivogur"), /Incomplete/);
  assert.throws(() => parseMulathingPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Múlaþing: refresh descriptors cover 3 pools on one URL", () => {
  assert.equal(mulathingVenuesForRefresh().length, 3);
  assert.ok(mulathingVenuesForRefresh().every(pool => pool.url === source.url));
});

test("Múlaþing parks menu item does not obscure the timetable or suppress real pool notices", () => {
  const menu = `<meta property="og:url" content="https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod">
    <aside><div class="box box_sitemap"><ul class="menu">
      <li><a href="/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod"><span>Sundlaug og íþróttahús</span></a></li>
      <li><a href="/is/thjonusta/umhverfi/opin-svaedi-og-gardar"><span>Opin svæði og garðar</span></a></li>
    </ul></div></aside>`;
  const html = assertVisibleIcelandHoursDocument(menu + page);
  for (const {slug} of mulathingVenuesForRefresh()) {
    assert.deepEqual(parseMulathingPool(html, source, slug), parseMulathingPool(page, source, slug));
  }
  for (const changed of [
    menu.replace("garðar", "garðar. Sundlaugin er lokuð"),
    menu.replace("</ul>", "<li>Sundlaug lokuð vegna viðhalds</li></ul>"),
    menu.replace("</aside>", '<img alt="Sundlaug lokuð"></aside>'),
    menu.replace("<aside>", '<aside role="alert">'),
    menu.replace("www.mulathing.is", "example.org"),
  ]) assert.throws(() => assertVisibleIcelandHoursDocument(changed + page), /Competing visible/);
});
