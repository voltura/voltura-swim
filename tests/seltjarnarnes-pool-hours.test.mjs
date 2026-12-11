import assert from "node:assert/strict";
import test from "node:test";
import { parseSeltjarnarnesPool, seltjarnarnesVenuesForRefresh } from "../scripts/seltjarnarnes-pool-hours.mjs";
import { assertVisibleIcelandHoursDocument } from "../scripts/iceland-operating-notices.mjs";

const source = { url: "https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shape, fetched 2026-12-09 (curl): the regular hours
// live in a sidebar box (div.box > .boxTitle h2 + .boxText), the
// holiday table in the main content.
const page = `<main>
<h2>Sundlaug Seltjarnarness</h2>
<p>Opið í dag kl. 09-15</p>
<h3>Almennir frídagar - opnun / lokun</h3>
<table>
<tr><th>Frídagur</th><th>Opnunartími</th></tr>
<tr><td>Nýársdagur</td><td>Lokað</td></tr>
<tr><td>Föstudagurinn langi</td><td>Lokað</td></tr>
<tr><td>Páskadagur</td><td>Lokað</td></tr>
<tr><td>Annar í páskum</td><td>Lokað</td></tr>
<tr><td>Verkalýðsdagurinn, 1. maí</td><td>Lokað</td></tr>
<tr><td>Hvítasunnudagur</td><td>Lokað</td></tr>
<tr><td>Lýðveldisdagurinn, 17. júní</td><td>Lokað</td></tr>
<tr><td>Frídagur Verslunarmanna</td><td>Lokað</td></tr>
<tr><td>Aðfangadagur jóla</td><td>9:00 - 12:30</td></tr>
<tr><td>Jóladagur</td><td>Lokað</td></tr>
<tr><td>Annar í jólum</td><td>Lokað</td></tr>
<tr><td>Gamlársdagur</td><td>9:00 - 12:30</td></tr>
</table>
<h3>Skólasund</h3>
<p>Skólasund í Litlu sundlauginni: Mánudaga-fimmtudaga kl. 08:00-14:00.</p>
<p>Skólasund í Stóru sundlauginni: Föstudaga kl. 08:00-12:00.</p>
</main>
<aside>
<div class="box box_tiny"><div class="boxTitle"><h2>Opnunartími</h2></div><div class="boxText"><p>Mán-fös: Kl. 06:30-22:00<br>Lau-sun: Kl. 08:00-19:30<br>Rauðir virkir dagar: 8:00-19:30</p>
<p>Opnun/Lokun á almennum frídögum <br>má skoða í töflunni hér til hliðar.</p></div></div>
</aside>`;

const I = (start, end) => [{ start, end }];

test("Seltjarnarnes menu and published sidebar timetable pass without silencing competing notices", () => {
  const [route] = seltjarnarnesVenuesForRefresh();
  assert.equal(route.url, source.url);
  const full = `<meta property="og:url" content="${route.url}">` + page
    .replace("<aside>", `<aside><div class="box_sitemap"><ul class="menu"><li>Sundlaug</li>
      <li><a href="/is/ibuar/ithrottir-og-tomstundir/opin-leiksvaedi"><span>Opin leiksvæði</span></a></li></ul></div>`)
    .replace('class="box box_tiny"', 'id="box_tiny_125" class="box box_tiny"');
  assert.deepEqual(parseSeltjarnarnesPool(assertVisibleIcelandHoursDocument(full), source), parseSeltjarnarnesPool(page, source));
  for (const changed of [
    full.replace("Opin leiksvæði", "Opin leiksvæði en sundlaug lokuð"),
    full.replace("hliðar.", "hliðar. Sundlaug lokuð."),
    full.replace("</aside>", "<p>Sundlaug lokuð</p></aside>"),
    full.replace("<aside>", '<aside class="notice">'),
  ]) assert.throws(() => assertVisibleIcelandHoursDocument(changed), /Competing visible/);
});

test("Seltjarnarnes: parses the regular week and the Christmas table", () => {
  const parsed = parseSeltjarnarnesPool(page, source);
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(480, 1170), I(480, 1170)]);
  assert.equal(parsed.hours[0].facilityOnly, true);
  assert.deepEqual(parsed.hours[1].week, Array(7).fill(null));
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [{ start: 540, end: 750 }] },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [{ start: 540, end: 750 }] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Seltjarnarnes: throws on a changed holiday row, a missing row and a changed red-weekday rule", () => {
  const changed = page.replace("<td>9:00 - 12:30</td>", "<td>9:00 - 12:00</td>");
  assert.throws(() => parseSeltjarnarnesPool(changed, source), /Changed.*Aðfangadagur jóla/);
  const missing = page.replace("<tr><td>Annar í jólum</td><td>Lokað</td></tr>\n", "");
  assert.throws(() => parseSeltjarnarnesPool(missing, source), /Unexpected.*holiday table size/);
  const changedRed = page.replace("Rauðir virkir dagar: 8:00-19:30", "Rauðir virkir dagar: 8:00-18:00");
  assert.throws(() => parseSeltjarnarnesPool(changedRed, source), /red-weekday rule/);
  assert.throws(() => parseSeltjarnarnesPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Seltjarnarnes: refresh descriptor covers 1 pool", () => {
  assert.equal(seltjarnarnesVenuesForRefresh().length, 1);
});
