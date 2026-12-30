import assert from "node:assert/strict";
import test from "node:test";
import {
  karhulaPoolUrl, parseKarhulaPool,
  tammisaariPoolUrl, parseTammisaariPool,
} from "../scripts/finnish-pool-hours-kotka-tammisaari.mjs";
import { parseKatariinaPool } from "../scripts/finnish-pool-hours-r2.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";

// Minimal scrubbed fragments from the official pages as captured /
// quoted 2026-12-12 (kotka.md, tammisaari.md, Codex Lenovo captures):
// Karhula h1 + weekly line, Katariina header block, Tammisaari
// canonical/h1/typo heading + two tables. No full page dumps.
const source = url => ({ url, checkedAt: "2026-12-12T09:00:00Z" });
const ex = (exceptions, day, kind = "swim") =>
  exceptions.find(item => item.from === day && item.kind === kind);

const karhulaHtml = `<main><h1>Karhulan uimahalli</h1>
<p>Syksyn aukioloajat 24.8. alkaen: Ma klo 12-20 Ti klo 6.30-21 Ke klo 6.30-20 To ja pe klo 6.30-21 La ja su klo 9-16</p>
<p>Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.</p>
<h3>Poikkeusaukioloajat 2026:</h3>
<p>6.12. Suljettu (Itsenäisyyspäivä)</p>
<p>24.12.- 26.12. Suljettu (Joulu)</p>
<p>Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.</p></main>`;

test("Karhula: swim week -30, Christmas per date, 1.1/6.1 unconfirmed, no entry", () => {
  const id = "fi-karhulan-uimahalli";
  const { hours, exceptions } = parseKarhulaPool(karhulaHtml, source(karhulaPoolUrl(id)), id);
  assert.equal(hours.length, 1);
  assert.equal(hours[0].kind, "swim");
  assert.deepEqual(hours[0].week.map(day => day[0]), [
    { start: 720, end: 1170 }, { start: 390, end: 1230 }, { start: 390, end: 1170 },
    { start: 390, end: 1230 }, { start: 390, end: 1230 },
    { start: 540, end: 930 }, { start: 540, end: 930 }]);
  assert.deepEqual(ex(exceptions, "2026-12-23").intervals, [{ start: 390, end: 1050 }]);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26"]) {
    assert.deepEqual(ex(exceptions, day).intervals, [], day);
  }
  assert.deepEqual(ex(exceptions, "2026-12-31").intervals, [{ start: 390, end: 1050 }]);
  // 1 Jan closure failed the live hyvinvointia check 2026-12-12 and
  // 6.1 is listed nowhere official: both unconfirmed, never guessed.
  assert.equal(ex(exceptions, "2027-01-01").unconfirmed, true);
  assert.equal(ex(exceptions, "2027-01-06").unconfirmed, true);
  assert.equal(exceptions.some(item => item.kind === "entry"), false);
});

test("Karhula: wrong h1 or changed week line throws", () => {
  const id = "fi-karhulan-uimahalli";
  assert.throws(() => parseKarhulaPool(
    karhulaHtml.replace("Karhulan uimahalli</h1>", "Kotkan uimala Katariina</h1>"),
    source(karhulaPoolUrl(id)), id), /unexpected h1/);
  assert.throws(() => parseKarhulaPool(
    karhulaHtml.replace("La ja su klo 9-16", "La ja su klo 9-18"),
    source(karhulaPoolUrl(id)), id), /Karhula week line/);
});

const katariinaHtml = `<main>
<p>Aukioloajat Ma-ti klo 6.30–21.00 Ke klo 12.00–20.00 To-pe klo 6.30–21.00 La-su klo 11.00–18.00</p>
<p>Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista. Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista. Arkisin omalla rannekkeella pääsee kulkemaan sisälle jo 30 min ennen kassojen avautumista (pl.keskiviikko).</p>
<h3>Poikkeusaukioloajat 2026:</h3>
<p>6.12. Suljettu (Itsenäisyyspäivä)</p>
<p>24.12.-25.12. Suljettu (Jouluaatto ja joulupäivä)</p>
<p>26.12. klo 11-18 (Tapaninpäivä)</p>
<p>Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.</p></main>`;

test("Katariina: capture fragment parses, 26.12 open, 1.1/6.1 unconfirmed", () => {
  const id = "fi-kotkan-uimala-katariina";
  const { hours, exceptions } = parseKatariinaPool(
    katariinaHtml, source("https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/"), id);
  assert.deepEqual(hours[0].week.map(day => day[0]), [
    { start: 390, end: 1230 }, { start: 390, end: 1230 }, { start: 720, end: 1170 },
    { start: 390, end: 1230 }, { start: 390, end: 1230 },
    { start: 660, end: 1050 }, { start: 660, end: 1050 }]);
  assert.deepEqual(ex(exceptions, "2026-12-23").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(ex(exceptions, "2026-12-26").intervals, [{ start: 660, end: 1050 }]);
  assert.equal(ex(exceptions, "2027-01-01").unconfirmed, true);
  assert.equal(ex(exceptions, "2027-01-06").unconfirmed, true);
});

const tammisaariHtml = `<html><head>
<link rel="canonical" href="https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/">
</head><body><main><h1>Uimahalli</h1>
<h2>Uimahallin aukiolojat</h2>
<table>
<tr><td>Maanantai, torstai</td><td>klo</td><td>06.00–21.00</td></tr>
<tr><td>Tiistai, perjantai</td><td>klo</td><td>08.00–21.00</td></tr>
<tr><td>Keskiviikko</td><td>klo</td><td>09.00–21.00</td></tr>
<tr><td>Lauantai, sunnuntai</td><td>klo</td><td>11.00–18.00</td></tr>
</table>
<p>Kassa ja uimahallin portti suljetaan tuntia ennen uimahallin sulkemista.</p>
<p>Altaat suljetaan, ja niistä tulee poistua viimeistään klo 20.45 (ma–pe) ja klo 17.45 (la–su).</p>
<h2>Uimahallin ja palloiluhallin kuntosalin poikkeavat aukioloajat 2.11.2026-18.6.2027</h2>
<table>
<tr><td>Perjantai 20.11.</td><td>Avoinna klo 08.00-16.00</td></tr>
<tr><td>Itsenäisyyspäivän aatto 5.12.</td><td>Avoinna klo 11.00-16.00</td></tr>
<tr><td>Itsenäisyyspäivä 6.12.</td><td>Suljettu</td></tr>
<tr><td>Jouluaaton aatto 23.12.</td><td>Avoinna klo 09.00-16.00</td></tr>
<tr><td>Jouluaatto, joulupäivä ja tapaninpäivä 24-26.12.</td><td>Suljettu</td></tr>
<tr><td>Uudenvuoden aatto 31.12.</td><td>Avoinna klo 06.00-16.00</td></tr>
<tr><td>Uudenvuodenpäivä 1.1.</td><td>Suljettu</td></tr>
<tr><td>Loppiainen 6.1.</td><td>Avoinna klo 11.00-18.00</td></tr>
<tr><td>Kiirastorstai 25.3</td><td>Avoinna klo 06.00-18.00</td></tr>
<tr><td>Pitkäperjantai 26.3</td><td>Suljettu</td></tr>
<tr><td>Pääsiäislauantai, pääsiäispäivä ja toinen pääsiäispäivä 26-29.3</td><td>Avoinna klo 11.00-18.00</td></tr>
<tr><td>Vappuaatto 30.4.</td><td>Avoinna klo 06.00-16.00</td></tr>
<tr><td>Vappupäivä 1.5.</td><td>Suljettu</td></tr>
<tr><td>Helatorstai 14.5.</td><td>Avoinna klo 11.00-18.00</td></tr>
<tr><td>Viikonloppu 12-13.6</td><td>Suljettu</td></tr>
<tr><td>Perjantai 18.6.</td><td>Avoinna klo 08.00-16.00</td></tr>
</table></main></body></html>`;

test("Tammisaari: swim -15 / entry -60, cap 2027-02-28, Christmas per date", () => {
  const id = "fi-tammisaaren-uimahalli";
  const { hours, exceptions } = parseTammisaariPool(
    tammisaariHtml, source(tammisaariPoolUrl(id)), id);
  const swim = hours.find(h => h.kind === "swim");
  const entry = hours.find(h => h.kind === "entry");
  // February gate (worker-c-1117-r1): exception table jumps 6.1 ->
  // 25.3 with no February row, so the standing week runs through
  // 2027-02-28; spring/Easter stays unclaimed past the cap.
  assert.equal(swim.validTo, "2027-02-28");
  assert.equal(entry.validTo, "2027-02-28");
  assert.deepEqual(swim.week.map(day => day[0]), [
    { start: 360, end: 1245 }, { start: 480, end: 1245 }, { start: 540, end: 1245 },
    { start: 360, end: 1245 }, { start: 480, end: 1245 },
    { start: 660, end: 1065 }, { start: 660, end: 1065 }]);
  assert.deepEqual(entry.week.map(day => day[0].end), [1200, 1200, 1200, 1200, 1200, 1020, 1020]);
  assert.deepEqual(ex(exceptions, "2026-12-23").intervals, [{ start: 540, end: 945 }]);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"]) {
    assert.deepEqual(ex(exceptions, day).intervals, [], day);
    assert.deepEqual(ex(exceptions, day, "entry").intervals, [], day);
  }
  assert.deepEqual(ex(exceptions, "2026-12-31").intervals, [{ start: 360, end: 945 }]);
  assert.deepEqual(ex(exceptions, "2027-01-06").intervals, [{ start: 660, end: 1065 }]);
  assert.deepEqual(ex(exceptions, "2027-01-06", "entry").intervals, [{ start: 660, end: 1020 }]);
  // No February exception is invented and the Easter conflict rows
  // never produce hours: last dated exception stays 6.1, and a
  // refresh inside February still parses to the 28.2 cap while a
  // March refresh throws for review instead of claiming spring.
  assert.equal(exceptions.some(item => item.from > "2027-01-06"), false);
  const feb = parseTammisaariPool(tammisaariHtml,
    { url: tammisaariPoolUrl(id), checkedAt: "2027-02-15T09:00:00Z" }, id);
  assert.deepEqual(feb.hours.map(h => h.validTo), ["2027-02-28", "2027-02-28"]);
  assert.throws(() => parseTammisaariPool(tammisaariHtml,
    { url: tammisaariPoolUrl(id), checkedAt: "2027-03-01T09:00:00Z" }, id),
    /next edition/);
});

test("Tammisaari: a February exception row throws fail-closed", () => {
  const id = "fi-tammisaaren-uimahalli";
  // Exact row-set pin: a February row added to the exception table
  // (closure or special hours) is unlisted and must throw, never be
  // absorbed into the standing February week.
  for (const row of [
    "<tr><td>Talviloma 22.2.</td><td>Suljettu</td></tr>",
    "<tr><td>Perjantai 12.2.</td><td>Avoinna klo 08.00-16.00</td></tr>",
    "<tr><td>Huoltotauko 15-19.2.</td><td>Suljettu</td></tr>",
  ]) {
    const withFeb = tammisaariHtml.replace(
      "<tr><td>Kiirastorstai 25.3</td>", row + "<tr><td>Kiirastorstai 25.3</td>");
    assert.throws(() => parseTammisaariPool(withFeb, source(tammisaariPoolUrl(id)), id),
      /unlisted exception row/, row);
  }
  // A February row in the weekly table throws the same way, and
  // dropping the 6.1 row (missing-row direction) also throws.
  assert.throws(() => parseTammisaariPool(
    tammisaariHtml.replace("<tr><td>Lauantai, sunnuntai</td>",
      "<tr><td>Helmikuu 1.2.</td><td>klo</td><td>06.00–21.00</td></tr><tr><td>Lauantai, sunnuntai</td>"),
    source(tammisaariPoolUrl(id)), id), /unlisted weekly row/);
  assert.throws(() => parseTammisaariPool(
    tammisaariHtml.replace("<tr><td>Loppiainen 6.1.</td><td>Avoinna klo 11.00-18.00</td></tr>", ""),
    source(tammisaariPoolUrl(id)), id), /missing exception row/);
});

test("Tammisaari: unlisted exception row or fixed typo heading throws", () => {
  const id = "fi-tammisaaren-uimahalli";
  const extraRow = tammisaariHtml.replace("</table></main>",
    "<tr><td>Vappu 1.5</td><td>Suljettu</td></tr></table></main>");
  assert.throws(() => parseTammisaariPool(extraRow, source(tammisaariPoolUrl(id)), id),
    /unlisted exception row "Vappu 1\.5 Suljettu"/);
  assert.throws(() => parseTammisaariPool(
    tammisaariHtml.replace("Uimahallin aukiolojat", "Uimahallin aukioloajat"),
    source(tammisaariPoolUrl(id)), id), /typo heading/);
  assert.throws(() => parseTammisaariPool(
    tammisaariHtml.replace("/fi/liikunta-ja-ulkoilu/uimahalli/", "/fi/"),
    source(tammisaariPoolUrl(id)), id), /canonical/);
});

test("Kotka + Tammisaari wired exactly once in the Finnish registry", () => {
  for (const id of ["fi-karhulan-uimahalli", "fi-kotkan-uimala-katariina", "fi-tammisaaren-uimahalli"]) {
    const entries = finnishPools.filter(entry => entry.id === id);
    assert.equal(entries.length, 1, id);
    assert.ok(entries[0].url.startsWith("https://"), id);
  }
});

test("Tammisaari keeps the February cutoff when the operator corrects Ascension Day", () => {
  const id = "fi-tammisaaren-uimahalli";
  const evidence = {url:tammisaariPoolUrl(id),checkedAt:"2026-12-30T06:00:00.000Z"};
  const updated = tammisaariHtml.replace("Helatorstai 14.5.", "Helatorstai 6.5")
    .replace("Kassa ja uimahallin", "Yksi vierailu oikeuttaa kahden tunnin oleskeluun uimahallissa. Kassa ja uimahallin");
  const {hours,exceptions} = parseTammisaariPool(updated,evidence,id);
  assert.match(hours[0].notes[0],/kaksi tuntia/u);
  assert.ok(hours.every(h=>h.validTo==="2027-02-28"));
  assert.deepEqual(exceptions,parseTammisaariPool(tammisaariHtml,evidence,id).exceptions);
  assert.throws(()=>parseTammisaariPool(updated.replace("Helatorstai 6.5","Helatorstai 7.5"),evidence,id));
  assert.throws(()=>parseTammisaariPool(updated.replace("kahden","kolmen"),evidence,id));
});
