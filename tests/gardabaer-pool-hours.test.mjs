import assert from "node:assert/strict";
import test from "node:test";
import { parseGardabaerPool, gardabaerVenuesForRefresh, parseUrridaholtsHours, gardabaerChristmasUrl } from "../scripts/gardabaer-pool-hours.mjs";

const source = { url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug", checkedAt: "2026-12-11T10:00:00Z" };

// Operator announcement published on 9 December 2026.
const hub = `<head><meta property="article:published_time" content="2026-12-09T15:49:55.849Z"></head><main>
<h1>Opnunartími sundlauga yfir jól og áramót</h1>
<p>Opnunartími sundlauganna í Ásgarði og á Álftanes yfir jól og áramót er sem hér segir:</p>
<p>23. des. (Þorláksmessa) 06:30 – 22:00</p>
<p>24. des. (aðfangadagur) 06:30 – 11:30</p>
<p>25. des. (jóladagur) Lokað</p>
<p>26. des. (annar í jólum) Lokað</p>
<p>27., 28., 29. og 30. des. Venjuleg opnun</p>
<p>31. des. (gamlársdagur) 06:30 – 11:30</p>
<p>1. jan. (nýársdagur) Lokað</p>
<p>2. jan. Venjuleg opnun</p>
<p>Aðgangur að íþróttasölum til æfinga er samkvæmt æfingatöflum innan þessara opnunartíma.</p>
<p>Mýrin (opin 23. des)</p>
<p>Sjáland (lokað 23. des)</p>
<p>Lokað 24., 25., 26., 31. des og 1. janúar.</p>
<p>Miðgarður</p>
<p>Lokað 25., 26. des og 1. janúar</p>
<p>Opið 10:00-12:00 aðfangadag og gamlársdag</p>
<p>525 8500</p>
<p>gardabaer@gardabaer.is</p>
</main>`;

const poolPage = (saturday, holidayStart) => `<main>
<h2>Opnunartími</h2>
<p>Virka daga: 06:30 til 22:00 Laugardaga: ${saturday} til 18:00 Sunnudaga: ${saturday} til 18:00</p>
<p>Opið í dag frá 08:00 til 18:00</p>
<h2>Opnunartími</h2>
<table>
<tr><th>Almennir opnunartímar</th><th></th></tr>
<tr><td>Virkir dagar</td><td>06:30–22:00</td></tr>
<tr><td>Laugardaga</td><td>${saturday}–18:00</td></tr>
<tr><td>Sunnudaga</td><td>${saturday}–22:00</td></tr>
</table>
<table>
<tr><th>Opnunartímar á helgidögum</th><th></th></tr>
<tr><td>Skírdagur</td><td>06:30–22:00</td></tr>
<tr><td>Föstudagurinn langi</td><td>Lokað</td></tr>
<tr><td>Páskadagur</td><td>Lokað</td></tr>
<tr><td>Annar í páskum</td><td>Lokað</td></tr>
<tr><td>Þorláksmessa</td><td>06:30–22:00</td></tr>
<tr><td>Aðfangadagur</td><td>${holidayStart}–11:30</td></tr>
<tr><td>Jóladagur</td><td>Lokað</td></tr>
<tr><td>Annar í jólum</td><td>Lokað</td></tr>
<tr><td>Gamlársdagur</td><td>${holidayStart}–11:30</td></tr>
<tr><td>Nýársdagur</td><td>Lokað</td></tr>
</table>
<table>
<tr><th>Gjaldskrá</th><th>Verð</th></tr>
<tr><td>Eitt skipti</td><td>1.420 kr.</td></tr>
</table>
</main>`;

const I = (start, end) => [{ start, end }];

test("Garðabær: the dated announcement supplies the two Ásgarð eve starts", () => {
  const parsed = parseGardabaerPool(poolPage("08:00", "08:00"), source, "asgardslaug", hub);
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(480, 1080), I(480, 1080)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 390, end: 1320 }] },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(390, 690) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(390, 690) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Garðabær: Álftanes parses with its own Saturday and holiday start", () => {
  const parsed = parseGardabaerPool(poolPage("09:00", "09:00"), source, "alftaneslaug", hub);
  assert.deepEqual(parsed.hours[0].week[5], [{ start: 540, end: 1080 }]);
  assert.deepEqual(parsed.hours[0].week[6], [{ start: 540, end: 1080 }]);
  assert.equal(parsed.exceptions.length, 6);
  assert.deepEqual(parsed.exceptions.find(exception => exception.from === "2026-12-24").intervals, I(390, 690));
});

test("Garðabær: a fixed Sunday table (18:00) also passes", () => {
  const fixed = poolPage("08:00", "08:00").replace("<td>08:00–22:00</td>", "<td>08:00–18:00</td>");
  assert.doesNotThrow(() => parseGardabaerPool(fixed, source, "asgardslaug", hub));
});

test("Garðabær: throws without the hub notice and on a changed hub line", () => {
  assert.throws(() => parseGardabaerPool(poolPage("08:00", "08:00"), source, "asgardslaug"), /Missing Garðabær hub/);
  assert.throws(() => parseGardabaerPool(poolPage("08:00", "08:00"), source, "asgardslaug", hub.replace("2026-12-09", "2025-12-09")), /dated/);
  // A changed hub line throws at the hub-assertion stage, before the
  // table/hub reconciliation runs (the reconciliation itself is a safety
  // net for future edits to the expected maps — both maps are asserted
  // exactly first, so a real disagreement cannot reach it today).
  const changedHub = hub.replace("25. des. (jóladagur) Lokað", "25. des. (jóladagur) 06:30 – 11:30");
  assert.throws(() => parseGardabaerPool(poolPage("08:00", "08:00"), source, "asgardslaug", changedHub), /Changed Garðabær hub Christmas line 25\. des\. \(jóladagur\)/);
  const changedTable = poolPage("08:00", "08:00").replace("<td>08:00–11:30</td>", "<td>08:00–12:00</td>");
  assert.throws(() => parseGardabaerPool(changedTable, source, "asgardslaug", hub), /Changed Garðabær holiday row Aðfangadagur/);
  assert.throws(() => parseGardabaerPool(poolPage("08:00", "08:00"), source, "sundlaug-akureyrar", hub), /Unknown/);
});

test("Garðabær: refresh descriptors need the hub notice as extraUrl", () => {
  const venues = gardabaerVenuesForRefresh();
  assert.equal(venues.length, 2);
  assert.ok(venues.every(venue => venue.extraUrl === gardabaerChristmasUrl));
});

test("Garðabær: Urriðaholtslaug applies the inclusive dated closure only when both sources match", () => {
  const page = `<p>Vegna framkvæmda innan íþróttamiðstöðvar Urriðaholts verður sundlaugin lokuð frá 16. desember 2026 til og með 3. janúar 2027.</p>
    <p>Urriðaholtslaug verður opnuð aftur samkvæmt hefðbundnum opnunartíma frá og með 4. janúar 2027 .</p>
    <p>Opnunartími Urriðaholtslaugar fyrir almenning er sem hér segir:</p>
    <p>Virka daga: 06:30 til 8:00 og 18:00 til 22:00 Laugardaga og sunnudaga: 9:00 til 18:00</p>`;
  const parsed = parseUrridaholtsHours(page, source, page);
  assert.deepEqual(parsed.exceptions, [{ from: "2026-12-16", to: "2027-01-03", kind: "swim", intervals: [] }]);
  assert.deepEqual(parsed.hours[0].week[0], [...I(390, 480), ...I(1080, 1320)]);
  assert.ok(parsed.hours[0].facilityOnly);
  assert.ok(parsed.hours[1].week.every(day => day === null));
  assert.throws(() => parseUrridaholtsHours(page, source, page.replace("4. janúar", "5. janúar")), /Missing captured/);
});
