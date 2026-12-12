import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  raumaPoolUrl, parseRaumaPool,
  virkkuPoolUrl, parseVirkkuPool,
  teuvaPoolUrl, parseTeuvaPool,
  raahePoolUrl, parseRaahePool,
  kunnonpaikkaPoolUrl, parseKunnonpaikkaPool,
  vesiVelhoR3PoolUrl, aanekoskiNewsUrl, parseVesiVelhoR3Pool,
  suolahtiR3PoolUrl, parseSuolahtiR3Pool,
} from "../scripts/finnish-pool-hours-r3.mjs";
import { finnishRound3PoolIds } from "../scripts/finnish-pool-hours-r3-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce the lines captured from the live raw HTML 2026-12-09
// (see ~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/).
const raumaHtml = `<main>
<p>Aukioloajat</p>
<ul><li>Maanantai kello 6–21</li><li>Tiistai kello 6–21</li><li>Keskiviikko kello 10–21</li><li>Torstai kello 6–21</li><li>Perjantai kello 8–21</li><li>Lauantai kello 10–18</li><li>Sunnuntai kello 10–18</li></ul>
<p>Poikkeavat aukioloajat:</p>
<p>Keskiviikko 23.12.26 auki kello 10-16</p><p>Torstai 24.12.26 suljettu</p><p>Perjantai 25.12.26 suljettu</p><p>Lauantai 26.12.26 suljettu</p><p>Torstai 31.12.26 auki kello 8-16</p>
<p>Perjantai 1.1.27 suljettu</p><p>Keskiviikko 6.1.27 auki kello 10-18</p><p>Perjantai 8.1. auki kello 8.00-14.00</p>
<p>Perjantai 26.3.27 auki kello 10-18</p><p>Maanantai 29.3.27 auki kello 10-18</p><p>Perjantai 30.4.27 auki kello 8-16</p>
<p>Lauantai 1.5. suljettu</p><p>Torstai 6.5.27 auki kello 10-18</p><p>Torstai 24.6.27 suljettu</p>
<p>Perjantai 25.6.27 suljettu</p><p>Lauantai 26.6. suljettu</p><p>Sunnuntai 27.6. suljettu</p>
<p>Uimahallin kassa menee kiinni tunti ennen sulkemisaikaa ja uintiaika päättyy puoli tuntia ennen sulkemisaikaa.</p></main>`;

const virkkuHtml = `<main>
<p>Virkun kaikki tilat suljettu to 17.12.-pe 18.12. käyttövesiputkiston saneeraustyön vuoksi!</p>
<p>Uimalan aukioloajat 28.9.2026 – 30.4.2027</p>
<ul><li>Maanantai, tiistai ja torstai klo 13.00-20.00</li><li>Keskiviikko klo 7.00-9.00, klo 13.00-20.00</li><li>Perjantai klo 7.00-9.00, klo 13.00-18.00</li><li>Lauantai klo 12.00-18.00</li><li>Sunnuntai SULJETTU</li></ul>
<p>Allastilat suljetaan 30 minuuttia ennen ja pesutiloista tulee poistua 15 minuuttia ennen sulkemisaikaa.</p>
<p>Palvelupisteen ja kahvion aukioloajat 28.9.2026 – 30.4.2027</p>
<p>Uimalan lipunmyynti suljetaan tuntia ennen uimalan sulkemisaikaa.</p></main>`;

const teuvaHtml = `<main>
<details><summary>Joulukuu ja tammikuun alun poikkeavat aukioloajat:</summary><figure><img src="https://teuva.fi/wp-content/uploads/2026/11/Uimahalli-joulukuu-tammikuun-alku-840x594.png" alt=""></figure><p><strong>Maanantai</strong><br>Suljettu<br><br><strong>Tiistai</strong><br>klo 13–15 Eläk./aik./sop.as. uintivuoro<br>klo 15–20 Yleinen uintiaika<br><br><strong>Keskiviikko</strong><br>klo 13–15 Eläk./aik./sop.as. uintivuoro<br>klo 15–20 Yleinen uintiaika<br><br><strong>Torstai</strong><br>klo 13–15 Eläk./aik./sop.as. uintivuoro<br>klo 15–20 Yleinen uintiaika<br><br><strong>Perjantai</strong><br>klo 13–15 Eläk./aik./sop.as. uintivuoro<br>klo 15–20 Yleinen uintiaika<br><br><strong>Lauantai</strong><br>klo 11–17 Yleinen uintiaika<br><br><strong>Sunnuntai</strong><br>Suljettu<br><br><strong>Huom! </strong>Allastilat suljetaan 30 min ennen sulkemisaikaa.</p></details></main>`;

const raaheHtml = `<main>
<h2>Poikkeusaukioloajat kaudella 2026</h2>
<p>1.1. uudenvuodenpäivä SULJETTU</p>
<p>5.1. loppiaisaatto klo 7.45-16.00</p>
<p>6.1. loppiainen SULJETTU</p>
<p>5.12. itsenäisyyspäivän aatto klo 10.00-16.00</p>
<p>6.12. itsenäisyyspäivä SULJETTU</p>
<p>23.12. jouluaatonaatto klo 7.45-16.00</p>
<p>24.-26.12. joulu SULJETTU</p>
<p>31.12. uudenvuodenaatto klo 7.45-16.00</p>
<p>Lipunmyynti suljetaan tuntia aikaisemmin.</p>
<p>Allasosasto suljetaan puoli tuntia aikaisemmin.</p>
<ul><li>ma klo 6.15-21.00</li><li>ti klo 7.45-21.00</li><li>ke klo 6.15-21.00</li><li>to klo 7.45-20.00</li><li>pe klo 7.45-20.00</li><li>la klo 10.00-18.00</li><li>su klo 10.00-16.00</li></ul></main>`;

const kunnonpaikkaHtml = `<main>
<p>Joulun ja vuodenvaihteen aukioloajat 21.12.2026–10.1.2027</p>
<p>Hotellin vastaanotto palvelee ympäri vuorokauden ja kuntosalit ovat avoinna joka päivä 5:00–24:00. Muina aikoina voimassa ovat alla olevat normaalit aukioloajat.</p>
<h3>Kylpylä</h3>
<p>21.–23.12. 7:00–20:30</p><p>24.12. 8:00–17:30</p><p>25.–27.12. 8:00–19:30</p><p>28.–30.12. 7:00–20:30</p><p>31.12.–1.1. 8:00–19:30</p><p>2.1. 8:00–20:30</p><p>3.1. 8:00–19:30</p><p>4.–5.1. 7:00–20:30</p><p>6.1. 8:00–19:30</p><p>7.–8.1. 7:00–20:30</p><p>9.1. 8:00–21:30</p><p>10.1. 8:00–20:30</p>
<table>
<tr><td>ma–to</td><td>7:00–20:30</td></tr>
<tr><td>pe</td><td>7:00–21:30</td></tr>
<tr><td>la</td><td>8:00–20:30</td></tr>
<tr><td>su</td><td>8:00–19:30</td></tr></table>
<table class="footer-table">
<tr><td>ma–to</td><td>7:00–20:30</td></tr>
<tr><td>pe</td><td>7:00–21:30</td></tr>
<tr><td>la</td><td>8:00–20:30</td></tr>
<tr><td>su</td><td>8:00–19:30</td></tr></table></main>`;

const vesiVelhoHtml = `<main>
<p>Kassa 0400 115 345 (ma, ke-pe klo 14-20.30, ti klo 7-20.30, la-su 12.00-17.30)</p>
<ul><li><b>Poikkeusaukiloloaikoja</b>: su 6.12. itsenäisyyspäivänä suljettu, joulun aikaan ke-pe 23.-25.12. suljettu, uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.</li></ul>
<h2>VesiVelhon aukioloajat 17.8.2026 alkaen</h2>
<table><tr><th>PÄIVÄ</th><th>UIMAHALLI</th><th>KASSAPALVELUT, LIPUNMYYNTI</th></tr>
<tr><td>Maanantai</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Tiistai</td><td>06.00 - 10.00 ja 14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Keskiviikko</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Torstai</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Perjantai</td><td>06.00 - 10.00*</td><td>SULJETTU</td></tr>
<tr><td>Lauantai</td><td>12.00 - 18.00</td><td>12.00 - 17.30</td></tr>
<tr><td>Sunnuntai</td><td>12.00 - 18.00</td><td>12.00 - 17.30</td></tr></table>
<p>Kassapalvelut suljetaan 30 min ennen sulkemisaikaa.</p>
<p>Kertalippujen myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen sulkemisaikaa, mutta kassalta voi ostaa muita tuotteita kassan aukioloajan.</p>
<p>Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu.</p>
<p>Allastilasta poistuttava 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.</p></main>`;

const suolahtiHtml = `<main>
<h2>Suolahden uimahallin aukioloajat 12.8.2026 alkaen</h2>
<table><tr><th>PÄIVÄ</th><th>UIMAHALLI</th><th>KASSAPALVELUT, LIPUNMYYNTI</th></tr>
<tr><td>Maanantai</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Tiistai</td><td>14.00 - 20.00</td><td>14.00 - 19.30</td></tr>
<tr><td>Keskiviikko</td><td>06.00 - 09.00 ja 14.00 - 20.00</td><td>06.00 - 08.30 ja 14.00 - 19.30</td></tr>
<tr><td>Torstai</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Perjantai</td><td>14.00 - 21.00</td><td>14.00 - 20.30</td></tr>
<tr><td>Lauantai</td><td>12.00 - 18.00</td><td>12.00 - 17.30</td></tr>
<tr><td>Sunnuntai</td><td>SULJETTU*</td><td>SULJETTU</td></tr>
<tr><td></td><td>*HUOM! VesiVelho on auki su</td><td></td></tr></table>
<p>Lippukassa ja ulko-ovi suljetaan 30 min ennen hallin sulkemisaikaa</p>
<p>Kertalipun myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen uimahallin sulkemisaikaa</p>
<p>Uintiaika loppuu 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.</p></main>`;

const aanekoskiNewsHtml = `<main>
<h2>Uimahallien aukiolo joulunja uuden vuoden aikaan</h2>
<p>2.12.2026</p>
<ul><li>Ke 23.12. - pe 25.12.2026 Suljettu</li>
<li>La 26.12. klo 12-18</li>
<li>Su 27.12. VesiVelho klo 12-18, Suolahden uimahalli suljettu</li>
<li>Ma 28.12. klo 14-21</li>
<li>Ti 29.12. VesiVelho klo 6-10 ja klo 14-21, Suolahden uimahalli klo 14-20</li>
<li>Ke 30.12. VesiVelho klo 14-21, Suolahden uimahalli klo 6-9 ja klo 14-21</li>
<li>To 31.12. - pe 1.1. Suljettu</li>
<li>La 2.1. klo 12-18</li>
<li>Su 3.1. VesiVelho klo 12-18, Suolahden uimahalli suljettu</li>
<li>ma 4.1. klo 14-21</li>
<li>Ti 5.1. VesiVelho klo 6-10 ja klo 14-21, Suolahden uimahalli klo 14-20</li>
<li>Ke 6.1. Suljettu</li></ul></main>`;

test("URL helpers map the seven round-3 venues", () => {
  assert.equal(raumaPoolUrl("fi-rauman-uimahalli"), "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/");
  assert.equal(virkkuPoolUrl("fi-virkistysuimala-virkku"), "https://www.virkku.fi/");
  assert.equal(teuvaPoolUrl("fi-teuvan-uimahalli"), "https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/");
  assert.equal(raahePoolUrl("fi-kuntokeidas-vesipekka"), "https://www.liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka");
  assert.equal(kunnonpaikkaPoolUrl("fi-kylpylahotelli-kunnonpaikka"), "https://kunnonpaikka.com/info/aukioloajat/");
  assert.equal(vesiVelhoR3PoolUrl("fi-aanekosken-uimahalli-vesivelho"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski");
  assert.equal(suolahtiR3PoolUrl("fi-suolahden-uimahalli"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti");
  assert.equal(aanekoskiNewsUrl, "https://www.aanekoski.fi/kulttuuri-ja-liikunta/liikunta/ajankohtaista");
  assert.equal(raumaPoolUrl("fi-kuhmon-uimahalli"), undefined);
  assert.deepEqual(finnishRound3PoolIds, [
    "fi-rauman-uimahalli",
    "fi-virkistysuimala-virkku",
    "fi-teuvan-uimahalli",
    "fi-kuntokeidas-vesipekka",
    "fi-kylpylahotelli-kunnonpaikka",
    "fi-aanekosken-uimahalli-vesivelho",
    "fi-suolahden-uimahalli",
  ]);
});

test("Rauma applies -30 min swim / -60 min entry and the 6.1 and 8.1 short days", () => {
  const { hours: [swim, entry], exceptions } = parseRaumaPool(raumaHtml, source, "fi-rauman-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 600, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 480, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1050 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(entry.week[2], [{ start: 600, end: 1200 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 600, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 600, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 480, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-08", "swim").intervals, [{ start: 480, end: 810 }]);
  assert.deepEqual(findException(exceptions, "2027-01-08", "entry").intervals, [{ start: 480, end: 780 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
});

test("Rauma throws when the exit-rule guard changes", () => {
  assert.throws(() => parseRaumaPool(raumaHtml.replace("puoli tuntia ennen sulkemisaikaa", "puoli tuntia ennen sulkemista"), source, "fi-rauman-uimahalli"), /Rauma exit rule/);
  assert.throws(() => parseRaumaPool(raumaHtml.replace("Tiistai kello 6–21", "Maanantai kello 6–21"), source, "fi-rauman-uimahalli"), /Duplicate Rauma weekday/);
});

test("Virkku keeps the two-slot Wed/Fri week, closes 17–18.12 and leaves Christmas unconfirmed (no schedule on the page)", () => {
  const { hours: [swim, entry], exceptions } = parseVirkkuPool(virkkuHtml, source, "fi-virkistysuimala-virkku");
  assert.deepEqual(swim.week[0], [{ start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[2], [{ start: 420, end: 510 }, { start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[4], [{ start: 420, end: 510 }, { start: 780, end: 1050 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[2], [{ start: 420, end: 480 }, { start: 780, end: 1140 }]);
  assert.deepEqual(entry.week[4], [{ start: 420, end: 480 }, { start: 780, end: 1020 }]);
  assert.deepEqual(entry.week[5], [{ start: 720, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-17", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-18", "entry").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-05", "swim"), undefined);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Teuva encodes the public 15–20 week and the image-transcribed closure", () => {
  const { hours: [swim], exceptions } = parseTeuvaPool(teuvaHtml, source, "fi-teuvan-uimahalli");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 900, end: 1170 }]);
  assert.deepEqual(swim.week[4], [{ start: 900, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  for (const day of ["2026-12-21", "2026-12-24", "2026-12-31", "2027-01-01", "2027-01-04"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
  }
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 900, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.equal(exceptions.length, 17);
});

test("Teuva dated records match the image transcription fixture", () => {
  const text = readFileSync(new URL("./fixtures/teuva-christmas-2026.txt", import.meta.url), "utf8");
  for (const day of ["21.12.2026", "24.12.2026", "31.12.2026", "1.1.2027", "4.1.2027"]) {
    assert.match(text, new RegExp(day.replaceAll(".", "\\.") + ": Suljettu"));
  }
  assert.match(text, /5\.1\.2027: Suljetaan klo 18/);
  assert.match(text, /6\.1\.2027: Suljettu \(Loppiainen/);
  const { exceptions } = parseTeuvaPool(teuvaHtml, source, "fi-teuvan-uimahalli");
  for (const day of ["2026-12-21", "2026-12-24", "2026-12-31", "2027-01-01", "2027-01-04"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
  }
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 900, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Raahe uses the venue page's 5.1 hours, not the central page's", () => {
  const { hours: [swim, entry], exceptions } = parseRaahePool(raaheHtml, source, "fi-kuntokeidas-vesipekka");
  assert.deepEqual(swim.week[0], [{ start: 375, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 465, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 465, end: 1170 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 930 }]);
  assert.deepEqual(entry.week[0], [{ start: 375, end: 1200 }]);
  assert.deepEqual(entry.week[6], [{ start: 600, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 465, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 465, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 465, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "entry").intervals, [{ start: 465, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 465, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  // 5.12/6.12 are before the edition window and must not be emitted.
  assert.equal(exceptions.some(item => item.from === "2026-12-05"), false);
  assert.equal(exceptions.some(item => item.from === "2026-12-06"), false);
});

test("Kunnonpaikka publishes the full 21.12–10.1 Christmas programme, 31.12/1.1/6.1 explicit", () => {
  const { hours: [swim], exceptions } = parseKunnonpaikkaPool(kunnonpaikkaHtml, source, "fi-kylpylahotelli-kunnonpaikka");
  assert.deepEqual(swim.week[0], [{ start: 420, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 420, end: 1290 }]);
  assert.deepEqual(swim.week[5], [{ start: 480, end: 1230 }]);
  assert.deepEqual(swim.week[6], [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 420, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 480, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-09", "swim").intervals, [{ start: 480, end: 1290 }]);
  assert.deepEqual(findException(exceptions, "2027-01-10", "swim").intervals, [{ start: 480, end: 1230 }]);
  // 7–8 January both end at 20:30, even though Fridays normally end at 21:30.
  assert.deepEqual(findException(exceptions, "2027-01-08", "swim").intervals, [{ start: 420, end: 1230 }]);
  assert.equal(findException(exceptions, "2027-01-15", "swim"), undefined);
  // Any edit to the anchored Kylpylä range list fails closed.
  assert.throws(() => parseKunnonpaikkaPool(
    kunnonpaikkaHtml.replace("9.1. 8:00–21:30", "9.1. 8:00–20:30"), source, "fi-kylpylahotelli-kunnonpaikka"));
});

test("VesiVelho round 3 adds the dated Christmas schedule and leaves entry unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parseVesiVelhoR3Pool(vesiVelhoHtml, aanekoskiNewsHtml, source, "fi-aanekosken-uimahalli-vesivelho");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 570 }]);
  assert.deepEqual(entry.week[4], []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.equal(findException(exceptions, "2026-12-26", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-27", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-28", "swim").intervals, [{ start: 840, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-29", "swim").intervals, [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  assert.equal(findException(exceptions, "2026-12-29", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-30", "swim").intervals, [{ start: 840, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2027-01-02", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, []);
});

test("VesiVelho round 3 throws when a news line changes", () => {
  assert.throws(() => parseVesiVelhoR3Pool(vesiVelhoHtml, aanekoskiNewsHtml.replace("La 26.12. klo 12-18", "La 26.12. klo 10-18"), source, "fi-aanekosken-uimahalli-vesivelho"), /Äänekoski Christmas news/);
});

test("Suolahti round 3 adds the dated schedule, including the 30.12 evening extension", () => {
  const { hours: [swim], exceptions } = parseSuolahtiR3Pool(suolahtiHtml, aanekoskiNewsHtml, source, "fi-suolahden-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 510 }, { start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.equal(findException(exceptions, "2026-12-26", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-27", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-28", "swim").intervals, [{ start: 840, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-29", "swim").intervals, [{ start: 840, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-30", "swim").intervals, [{ start: 360, end: 510 }, { start: 840, end: 1230 }]);
  assert.equal(findException(exceptions, "2026-12-30", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2027-01-02", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-03", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-03", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 840, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Raahe permits explicit 2026 and 2027 years but rejects a mismatched or additional winter notice", () => {
  const page = raaheHtml.replace(" kaudella 2026", "").replaceAll(".12. ", ".12.2026 ").replaceAll(".1. ", ".1.2027 ");
  const parse = input => parseRaahePool(input, source, "fi-kuntokeidas-vesipekka");
  assert.deepEqual(parse(page), parse(raaheHtml));
  assert.throws(() => parse(page.replace("5.1.2027", "5.1.2026")), /winter timetable/u);
  assert.throws(() => parse(page.replace("</main>","<p>7.1.2027 SULJETTU</p></main>")), /winter timetable/u);
});
