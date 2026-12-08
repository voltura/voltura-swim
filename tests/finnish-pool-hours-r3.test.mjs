import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  raumaPoolUrl, parseRaumaPool,
  kuhmoPoolUrl, parseKuhmoPool,
  virkkuPoolUrl, parseVirkkuPool,
  kinnulaPoolUrl, parseKinnulaPool,
  teuvaPoolUrl, parseTeuvaPool,
  raahePoolUrl, parseRaahePool,
  rautalampiPoolUrl, parseRautalampiPool,
  kunnonpaikkaPoolUrl, parseKunnonpaikkaPool,
  vesiVelhoR3PoolUrl, aanekoskiNewsUrl, parseVesiVelhoR3Pool,
  suolahtiR3PoolUrl, parseSuolahtiR3Pool,
} from "../scripts/finnish-pool-hours-r3.mjs";
import { finnishRound3PoolIds } from "../scripts/finnish-pool-hours-r3-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce ONLY the lines captured from the live pages 2026-12-08
// (rendered text) or, where flagged in the parser comments, the 2026-12-08
// research notes. Selectors are DRAFT until Lenovo validates raw HTML.
const raumaHtml = `<main>
<p>Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.</p>
<p>Lipunmyynti päättyy tuntia ennen sulkemisaikaa.</p>
<ul><li>Ma 6–21</li><li>Ti 6–21</li><li>Ke 10–21</li><li>To 6–21</li><li>Pe 8–21</li><li>La 10–18</li><li>Su 10–18</li></ul>
<p>23.12. klo 10-16</p><p>24.-26.12. suljettu</p><p>31.12. klo 8-16</p>
<p>1.1. suljettu</p><p>6.1. klo 10-18</p><p>8.1. klo 8-14</p></main>`;

const kuhmoHtml = `<main>
<p>Jouluviikko 21.–27.12.</p>
<ul><li>Ma 13–20</li><li>Ti 13–20</li><li>Ke 7–13</li><li>To suljettu</li><li>Pe suljettu</li><li>La suljettu</li><li>Su suljettu</li></ul>
<p>Ulko-ovi lukittuu 30 minuuttia ennen sulkemisaikaa.</p></main>`;

const virkkuHtml = `<main>
<p>Allasosasto suljetaan 30 minuuttia ennen sulkemisaikaa.</p>
<p>Lipunmyynti päättyy tuntia ennen sulkemisaikaa.</p>
<ul><li>Ma, ti, to 13–20</li><li>Ke 7–9 ja 13–20</li><li>Pe 7–9 ja 13–18</li><li>La 12–18</li><li>Su suljettu</li></ul>
<p>Käyttövesiputkiston saneeraustyön vuoksi kaikki Virkun tilat ovat suljettuina 17.12.–18.12.</p></main>`;

const kinnulaHtml = `<main>
<h2>JOULUN JA VUODENVAIHTEEN AUKIOLOAJAT</h2>
<p>21.12. klo 14-20</p><p>22.12. klo 14-20</p><p>26.12. klo 10-18</p>
<p>28.12. klo 14-20</p><p>29.12. klo 14-20</p><p>30.12. klo 14-20</p>
<ul><li>Ma suljettu</li><li>Ti 18–20</li><li>Ke, to, pe 15.30–20</li><li>La 10–18</li><li>Su suljettu</li></ul></main>`;

const teuvaHtml = `<main>
<p>Ma: Suljettu; Ti–Pe: klo 13–15 Eläk./aik./sop.as. uintivuoro, klo 15–20 Yleinen uintiaika; La: klo 11–17 Yleinen uintiaika; Su: Suljettu.</p>
<p>Allastilat suljetaan 30 min ennen sulkemisaikaa.</p>
<h2>Joulukuu ja tammikuun alun poikkeavat aukioloajat</h2></main>`;

const raaheHtml = `<main>
<h2>Poikkeusaukioloajat kaudella 2026</h2>
<p>5.12. klo 10–16, 6.12. suljettu, 23.12. klo 7.45–16, 24.–26.12. suljettu, 31.12. klo 7.45–16, 1.1. suljettu, 5.1. loppiaisaatto klo 7.45–16, 6.1. suljettu</p>
<p>Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.</p>
<p>Lipunmyynti päättyy tuntia ennen sulkemisaikaa.</p>
<ul><li>Ma 6.15–21</li><li>Ti 7.45–21</li><li>Ke 6.15–21</li><li>To 7.45–20</li><li>Pe 7.45–20</li><li>La 10–18</li><li>Su 10–16</li></ul></main>`;

const rautalampiHtml = `<main>
<p>Uimahalli on joulutauolla 23.12.2026-3.1.2027, jolloin uimahalli on kiinni.</p>
<p>Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.</p>
<ul><li>Ma 17–20.30</li><li>Ti 16–20</li><li>Ke 17–20.30</li><li>To 16–18.25</li><li>Pe 17–20.30</li><li>La suljettu</li><li>Su suljettu</li></ul>
<p>Tiistaisin eläkeläiset klo 16–17.30 ja vesijuoksu ja kuntouinti klo 17.30–20.</p>
<p>Torstaisin kansalaisopiston vesijumppa klo 16–18.25.</p></main>`;

const kunnonpaikkaHtml = `<main>
<p>On public holidays, the spa follows Sunday opening hours.</p>
<ul><li>Ma, ti, ke, to 7–20.30</li><li>Pe 7–21.30</li><li>La 8–20.30</li><li>Su 8–19.30</li></ul>
<p>23.12. klo 7-20.30</p><p>24.12. klo 8-17.30</p><p>25.12. klo 8-19.30</p><p>26.12. klo 8-19.30</p></main>`;

const vesiVelhoHtml = `<main>
<p>Kassa 0400 115 345 (ma, ke-pe klo 14-20.30, ti klo 7-20.30, la-su 12.00-17.30)</p>
<ul><li>Poikkeusaukioloaikoja: su 6.12. itsenäisyyspäivänä suljettu, joulun aikaan ke-pe 23.-25.12. suljettu, uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.</li></ul>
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
<h2>Uimahallien aukiolo joulun ja uuden vuoden aikaan</h2>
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

test("URL helpers map the ten round-3 venues", () => {
  assert.equal(raumaPoolUrl("fi-rauman-uimahalli"), "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/");
  assert.equal(kuhmoPoolUrl("fi-kuhmon-uimahalli"), "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/");
  assert.equal(virkkuPoolUrl("fi-virkistysuimala-virkku"), "https://www.virkku.fi/");
  assert.equal(kinnulaPoolUrl("fi-uimahalli-heikinhalli"), "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html");
  assert.equal(teuvaPoolUrl("fi-teuvan-uimahalli"), "https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/");
  assert.equal(raahePoolUrl("fi-kuntokeidas-vesipekka"), "https://www.liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka");
  assert.equal(rautalampiPoolUrl("fi-rautalammin-uimahalli"), "https://www.rautalampi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/");
  assert.equal(kunnonpaikkaPoolUrl("fi-kylpylahotelli-kunnonpaikka"), "https://kunnonpaikka.com/info/aukioloajat/");
  assert.equal(vesiVelhoR3PoolUrl("fi-aanekosken-uimahalli-vesivelho"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski");
  assert.equal(suolahtiR3PoolUrl("fi-suolahden-uimahalli"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti");
  assert.equal(aanekoskiNewsUrl, "https://www.aanekoski.fi/kulttuuri-ja-liikunta/liikunta/ajankohtaista");
  assert.equal(raumaPoolUrl("fi-kuhmon-uimahalli"), undefined);
  assert.deepEqual(finnishRound3PoolIds, [
    "fi-rauman-uimahalli",
    "fi-kuhmon-uimahalli",
    "fi-virkistysuimala-virkku",
    "fi-uimahalli-heikinhalli",
    "fi-teuvan-uimahalli",
    "fi-kuntokeidas-vesipekka",
    "fi-rautalammin-uimahalli",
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
  assert.throws(() => parseRaumaPool(raumaHtml.replace("30 minuuttia ennen", "20 minuuttia ennen"), source, "fi-rauman-uimahalli"), /Rauma swim exit rule/);
  assert.throws(() => parseRaumaPool(raumaHtml.replace("Ti 6–21", "Ma 6–21"), source, "fi-rauman-uimahalli"), /Duplicate Rauma hours weekday/);
});

test("Kuhmo encodes only the 21–27.12 block as a dated entry", () => {
  const { hours: [swim, entry], exceptions } = parseKuhmoPool(kuhmoHtml, source, "fi-kuhmon-uimahalli");
  assert.equal(swim.validFrom, "2026-12-21");
  assert.equal(swim.validTo, "2026-12-27");
  assert.equal(entry.validFrom, "2026-12-21");
  assert.equal(entry.validTo, "2026-12-27");
  assert.deepEqual(swim.week[0], [{ start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[2], [{ start: 420, end: 750 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[0], [{ start: 780, end: 1170 }]);
  assert.deepEqual(entry.week[2], [{ start: 420, end: 750 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 420, end: 750 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "entry").intervals, []);
  assert.equal(exceptions.length, 8);
});

test("Kuhmo throws when the Christmas week block is missing", () => {
  assert.throws(() => parseKuhmoPool(kuhmoHtml.replace("21.–27.12.", "28.12.–3.1."), source, "fi-kuhmon-uimahalli"), /Kuhmo Christmas week block/);
});

test("Virkku keeps the two-slot Wed/Fri week and closes 17–18.12", () => {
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
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Kinnula forces Saturday closed and encodes the Christmas list", () => {
  const { hours: [swim], exceptions } = parseKinnulaPool(kinnulaHtml, source, "fi-uimahalli-heikinhalli");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1080, end: 1200 }]);
  assert.deepEqual(swim.week[2], [{ start: 930, end: 1200 }]);
  assert.deepEqual(swim.week[4], [{ start: 930, end: 1200 }]);
  assert.deepEqual(swim.week[5], []);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(findException(exceptions, "2026-12-21", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-22", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-28", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-30", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-24", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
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

test("Rautalampi encodes public sessions only and the Christmas break", () => {
  const { hours: [swim], exceptions } = parseRautalampiPool(rautalampiHtml, source, "fi-rautalammin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 1050, end: 1170 }]);
  assert.deepEqual(swim.week[2], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(swim.week[4], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[5], []);
  for (const day of ["2026-12-23", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-03"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
  }
  // 6.1 is unconfirmed: break-ends-3.1 vs "public holidays closed" conflict.
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Kunnonpaikka applies Sunday hours on 1.1 and 6.1 by the stated rule", () => {
  const { hours: [swim], exceptions } = parseKunnonpaikkaPool(kunnonpaikkaHtml, source, "fi-kylpylahotelli-kunnonpaikka");
  assert.deepEqual(swim.week[0], [{ start: 420, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 420, end: 1290 }]);
  assert.deepEqual(swim.week[5], [{ start: 480, end: 1230 }]);
  assert.deepEqual(swim.week[6], [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 420, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 480, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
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
  const { hours: [swim, entry], exceptions } = parseSuolahtiR3Pool(suolahtiHtml, aanekoskiNewsHtml, source, "fi-suolahden-uimahalli");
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
