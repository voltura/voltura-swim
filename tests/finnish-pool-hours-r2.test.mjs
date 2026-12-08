import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  katariinaPoolUrl, parseKatariinaPool,
  karhulaPoolUrl, karhulaRulesUrl, parseKarhulaPool,
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  seinajokiPoolUrl, parseSeinajokiPool,
  someroPoolUrl, parseSomeroPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  vesiVelhoPoolUrl, parseVesiVelhoPool,
  suolahtiPoolUrl, parseSuolahtiPool,
  kiteePoolUrl, parseKiteePool,
  ilomantsiPoolUrl, parseIlomantsiPool,
  ikaalinenPoolUrl, ikaalinenChristmasUrl, parseIkaalinenPool,
  luumakiPoolUrl, parseLuumakiPool,
} from "../scripts/finnish-pool-hours-r2.mjs";
import { finnishRound2PoolIds } from "../scripts/finnish-pool-hours-r2-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce ONLY the lines captured from the live pages 2026-12-08
// (rendered text) or, where flagged in the parser comments, the 2026-12-08
// research notes. Selectors are DRAFT until Lenovo validates raw HTML.
const katariinaHtml = `<main>
<p>Aukioloajat Ma-ti klo 6.30–21.00 Ke klo 12.00–20.00 To-pe klo 6.30–21.00 La-su klo 11.00–18.00</p>
<p>Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista. Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista. Arkisin omalla rannekkeella pääsee kulkemaan sisälle jo 30 min ennen kassojen avautumista (pl.keskiviikko).</p>
<h3>Poikkeusaukioloajat 2026:</h3>
<p>6.12. Suljettu (Itsenäisyyspäivä)</p>
<p>24.12.-25.12. Suljettu (Jouluaatto ja joulupäivä)</p>
<p>26.12. klo 11-18 (Tapaninpäivä)</p>
<p>Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.</p></main>`;

const karhulaHtml = `<main>
<h2>Palveluajat</h2>
<p>maanantai 12.00–20.00, tiistai 6.30–21.00, keskiviikko 6.30–20.00, torstai-perjantai 6.30–21.00, lauantai-sunnuntai 9.00–16.00</p>
<h3>Poikkeavat palveluajat</h3>
<p>24.12.2026 jouluaatto, Suljettu, 25.12.2026 joulupäivä, Suljettu, 26.12.2026 tapaninpäivä, Suljettu, 1.1.2027 uudenvuodenpäivä, Suljettu, 6.12.2027 itsenäisyyspäivä, Suljettu</p></main>`;
const karhulaRulesHtml = `<main><p>Kassa menee kiinni tuntia ennen uimahallin sulkeutumista. Uintiaika päättyy 30 min ennen ja saunojen lämmitys päättyy 20 min ennen uimahallin sulkeutumista. Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista.</p></main>`;

const pikkuSaimaaHtml = `<main>
<p>Uintiaika on 2 tuntia.</p>
<p>Lipunmyynti päättyy 30 minuuttia ennen uintiajan päättymistä.</p>
<ul><li>Ma 6–19:45</li><li>Ti 13:30–19:45</li><li>Ke 6–19:45</li><li>To 13:30–19:45</li><li>Pe 6–19:45</li><li>La 11–17</li><li>Su 11–17</li></ul>
<p>6.12. suljettu</p><p>23.-25.12. suljettu</p><p>31.12. klo 13.30-18</p><p>1.1.2027 suljettu</p></main>`;

const seinajokiHtml = `<main>
<p>Uintiaika päättyy 15 minuuttia ennen sulkemisaikaa.</p>
<p>Sisäänpääsy päättyy 45 minuuttia ennen sulkemisaikaa.</p>
<ul><li>Ma, ke, pe 8–21</li><li>Ti, to 6.30–20.15</li><li>La, su 10–18</li></ul>
<p>23.12. suljetaan klo 18</p><p>24.-26.12. suljettu</p><p>31.12. suljetaan klo 18</p>
<p>1.1. suljettu</p><p>5.1. suljetaan klo 18</p><p>6.1. suljettu</p></main>`;

const someroHtml = `<main>
<p>Allasosasto suljetaan 30 minuuttia ennen sulkemisaikaa.</p>
<ul><li>Ma 12–21</li><li>Ti, ke, pe 6–21</li><li>To 9–21</li><li>La, su 12–18</li></ul>
<p>6.12. suljettu</p><p>12.12. suljettu</p><p>23.12. suljetaan klo 16</p>
<p>24.-26.12. suljettu</p><p>31.12. suljetaan klo 16</p><p>1.1. suljettu</p><p>6.1. suljettu</p></main>`;

const wintteriHtml = `<main>
<p>Aukiolot, Ma: 8:00–21:30, Ti: 6:00–21:30, Ke: 12:00–21:30, To: 6:00–21:30, Pe: 8:00–21:30, La: 9:00–17:30, Su: 12:00–17:30, Poikkeusaukiolot, Lipunmyynti avoinna</p>
<p>ma, ti klo 8.00-19.30</p><p>ke klo 9.30-19.30</p><p>to, pe klo 8.00-19.30</p><p>la klo 8.45-16.00</p><p>su klo 11.45-16.00</p>
<p>Lipunmyynnin ollessa suljettuna, uimaan pääsee ainoastaan sarjarannekkeella.</p>
<p>Uintiaika allasosastolla on 2 tuntia.</p>
<p>Allasosasto sulkee 30 min ennen aukiolon päättymistä.</p>
<p>Uimahalli auki poikkeusajoin syksy 2026: 26.12. 12.00 - 17.30</p>
<p>Uimahalli suljettu: 23.-25.12. Joulunaika</p>
<p>31.12. Uudenvuodenaatto, 1.1. Uudenvuodenpäivä</p></main>`;

const savitaipaleHtml = `<main>
<p>Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.</p>
<ul><li>Ma 15–19</li><li>Ti 6–9</li><li>Ke 15–20</li><li>To 6–9</li><li>Pe 15–19</li><li>La 12–18</li><li>Su suljettu</li></ul>
<p>to-pe 24.-25.12.2026 suljettu, joulu</p>
<p>la 26.12.2026 tapaninpäivä, avoinna klo 12-16</p>
<p>pe 1.1.2026 suljettu, uudenvuodenpäivä</p>
<p>ke 6.1.2027 suljettu, loppiainen</p>
<p>pe 26.3.2027 suljettu, pitkäperjantai</p>
<p>ma 29.3.2027 suljettu, 2.pääsiäispäivä</p>
<p>la 1.5.2027 suljettu, vappu</p>
<p>to 6.5.2027 suljettu, helatorstai</p></main>`;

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

const kiteeHtml = `<main>
<p>Ma–to 14.30–20</p>
<p>Aamu-uinti ti ja to 6.15–8</p>
<p>La 11–17</p>
<p>Su suljettu</p>
<p>Perjantain yleisövuoro on suljettu loppuvuoden 2026 henkilöstövajeen vuoksi.</p>
<p>Lipunmyynti päättyy klo 19.00 arkisin.</p>
<p>Allas suljetaan 30 minuuttia ennen sulkemisaikaa.</p>
<p>24.12. suljettu</p><p>25.12. suljettu</p><p>26.12. suljettu</p><p>1.1.2027 suljettu</p></main>`;

const ilomantsiHtml = `<main>
<p>Uimahallin aukioloajat 14.9.2026-9.5.2027</p>
<p>ma, ke, pe 14.00-20.00 ti ja to 7.00-14.00 la 11.00-17.00</p>
<p>Jouluviikolla avoinna: 21.12. ma klo 14.00-20.00 22.12. ti klo 7.00-14.00 23.12. ke klo 14.00-18.00 (lipun myynti sulkeutuu klo 17.00) 24.-25.12. suljettu 26.12. la klo 11.00-17.00</p>
<p>Suljettu itsenäisyyspäivänä, uudenvuodenpäivänä, loppiaisena, vappuna ja helatorstaina.</p>
<p>Uimahallia huolletaan 11.1.-17.1.2027 (suljettu)</p>
<p>Uintiaika on 1½ h. Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista. Suljemme allasoston 30 min ja saunatilat 15 min ennen aukioloajan päättymistä.</p></main>`;

const ikaalinenHoursHtml = `<main>
<p>Maanantai–lauantai klo 8.00–21.00</p>
<p>Sunnuntai klo 8.00–19.00</p>
<p>Allas suljetaan 30 minuuttia ennen sulkemisaikaa.</p>
<p>Lipunmyynti päättyy tuntia ennen sulkemisaikaa.</p></main>`;
const ikaalinenChristmasHtml = `<main>
<h2>JOULU KYLPYLÄSSÄ - Jouluohjelma</h2>
<h3>Jouluaatto 24.12.</h3>
<table><tr><td>Vesitropiikki</td><td>8:00-20:00</td></tr><tr><td>Playroom</td><td>9:00-14:00</td></tr></table>
<h3>Joulupäivä 25.12.</h3>
<table><tr><td>Vesitropiikki</td><td>8:00-21:00</td></tr><tr><td>Playroom</td><td>9:00-21:00</td></tr></table>
<h3>tapaninpäivä 26.12.</h3>
<table><tr><td>Vesitropiikki</td><td>8:00-21:00</td></tr><tr><td>Playroom</td><td>9:00-23:00</td></tr></table></main>`;

const luumakiHtml = `<main>
<h2>YLEISET VUOROT 2026</h2>
<p>MAANANTAI, TIISTAI, KESKIVIIKKO, TORSTAI klo 14.00 - 19.00</p>
<p>PERJANTAI klo 10.00 - 17.00</p>
<p>LAUANTAI klo 8.30 - 13.00</p>
<p>SUNNUNTAI klo 10.00 - 14.00</p>
<p>Noudata aikataulua! Jos vuoro alkaa klo 10, mene pukuhuoneeseen aikaisintaan klo 10! Poistu pukuhuoneesta vuoron loppumisajankohtaan mennessä.</p></main>`;

test("URL helpers map the thirteen round-2 venues", () => {
  assert.equal(katariinaPoolUrl("fi-kotkan-uimala-katariina"), "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/");
  assert.equal(karhulaPoolUrl("fi-karhulan-uimahalli"), "https://suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f");
  assert.equal(karhulaRulesUrl, "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/");
  assert.equal(pikkuSaimaaPoolUrl("fi-uimahalli-pikkusaimaa"), "https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/");
  assert.equal(seinajokiPoolUrl("fi-seinajoen-uimahalli"), "https://www.seinajoki.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli-urheilutalo/");
  assert.equal(someroPoolUrl("fi-someron-uimahalli-loiske"), "https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/");
  assert.equal(wintteriPoolUrl("fi-wintterin-uimahalli"), "https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli");
  assert.equal(savitaipalePoolUrl("fi-savitaipaleen-uimahalli"), "https://savitaipale.fi/uimahalli");
  assert.equal(vesiVelhoPoolUrl("fi-aanekosken-uimahalli-vesivelho"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski");
  assert.equal(suolahtiPoolUrl("fi-suolahden-uimahalli"), "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti");
  assert.equal(kiteePoolUrl("fi-kiteen-uimahalli-vespeli"), "https://miunhyvinvointi.fi/palvelu/urheilutalo-uimahalli-vespeli/");
  assert.equal(ilomantsiPoolUrl("fi-ilomantsin-uimahalli"), "https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/");
  assert.equal(ikaalinenPoolUrl("fi-ikaalisten-kylpyla"), "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto");
  assert.equal(ikaalinenChristmasUrl, "https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa");
  assert.equal(luumakiPoolUrl("fi-luumaen-palvelukeskuksen-allasosasto"), "https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto");
  assert.equal(katariinaPoolUrl("fi-karhulan-uimahalli"), undefined);
  assert.deepEqual(finnishRound2PoolIds, [
    "fi-kotkan-uimala-katariina",
    "fi-karhulan-uimahalli",
    "fi-uimahalli-pikkusaimaa",
    "fi-seinajoen-uimahalli",
    "fi-someron-uimahalli-loiske",
    "fi-wintterin-uimahalli",
    "fi-savitaipaleen-uimahalli",
    "fi-aanekosken-uimahalli-vesivelho",
    "fi-suolahden-uimahalli",
    "fi-kiteen-uimahalli-vespeli",
    "fi-ilomantsin-uimahalli",
    "fi-ikaalisten-kylpyla",
    "fi-luumaen-palvelukeskuksen-allasosasto",
  ]);
});

test("Katariina applies the -30 min swim offset and the eve-rule 18:00 closes", () => {
  const { hours: [swim], exceptions } = parseKatariinaPool(katariinaHtml, source, "fi-kotkan-uimala-katariina");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 720, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1050 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim"), { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 390, end: 1050 }]);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Katariina throws when the exit-rule guard changes", () => {
  assert.throws(() => parseKatariinaPool(katariinaHtml.replace("30 min ennen", "20 min ennen"), source, "fi-kotkan-uimala-katariina"), /Katariina exit rule/);
  assert.throws(() => parseKatariinaPool(katariinaHtml.replace("Aukioloajat Ma-ti", "Aukiolo Ma-ti"), source, "fi-kotkan-uimala-katariina"), /Katariina week not found/);
});

test("Karhula parses the Suomi.fi week and the shared-Kotka eve closes", () => {
  const { hours: [swim], exceptions } = parseKarhulaPool(karhulaHtml, karhulaRulesHtml, source, "fi-karhulan-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 390, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 390, end: 1050 }]);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  // 6.12.2027 is outside the edition window and must not be emitted.
  assert.equal(exceptions.some(item => item.from === "2027-12-06"), false);
});

test("Karhula throws when the rules page loses the exit rule", () => {
  assert.throws(() => parseKarhulaPool(karhulaHtml, "<main><p>Ei sääntöjä.</p></main>", source, "fi-karhulan-uimahalli"), /Karhula kassa cutoff/);
});

test("PikkuSaimaa week is swim time; entry ends 30 min earlier; 31.12 short day", () => {
  const { hours: [swim, entry], exceptions } = parsePikkuSaimaaPool(pikkuSaimaaHtml, source, "fi-uimahalli-pikkusaimaa");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1185 }]);
  assert.deepEqual(swim.week[1], [{ start: 810, end: 1185 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1020 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1155 }]);
  assert.deepEqual(entry.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 810, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, [{ start: 810, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Seinäjoki applies -15 min swim / -45 min entry and the 5.1 close", () => {
  const { hours: [swim, entry], exceptions } = parseSeinajokiPool(seinajokiHtml, source, "fi-seinajoen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1245 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1065 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1215 }]);
  assert.deepEqual(entry.week[1], [{ start: 390, end: 1170 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1035 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 480, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 480, end: 1035 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 390, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Somero applies the -30 min swim offset and the 16:00 closes end swim at 15:30", () => {
  const { hours: [swim], exceptions } = parseSomeroPool(someroHtml, source, "fi-someron-uimahalli-loiske");
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 540, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-12", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 540, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Wintteri parses the verbatim week, ticket-sales week and 26.12 exception", () => {
  const { hours: [swim, entry], exceptions } = parseWintteriPool(wintteriHtml, source, "fi-wintterin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 720, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1020 }]);
  assert.deepEqual(swim.week[6], [{ start: 720, end: 1020 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1170 }]);
  assert.deepEqual(entry.week[2], [{ start: 570, end: 1170 }]);
  assert.deepEqual(entry.week[5], [{ start: 525, end: 960 }]);
  assert.deepEqual(entry.week[6], [{ start: 705, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 1020 }]);
  assert.equal(findException(exceptions, "2026-12-26", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, []);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Savitaipale handles Sunday closed, the 26.12 free swim and the 1.1 typo", () => {
  const { hours: [swim], exceptions } = parseSavitaipalePool(savitaipaleHtml, source, "fi-savitaipaleen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 900, end: 1110 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 510 }]);
  assert.deepEqual(swim.week[2], [{ start: 900, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  // Out-of-window 2027 exceptions are allow-listed but never emitted.
  assert.equal(exceptions.some(item => item.from >= "2027-02-01"), false);
});

test("VesiVelho table gives swim -30 and the kassa column, Friday entry closed", () => {
  const { hours: [swim, entry], exceptions } = parseVesiVelhoPool(vesiVelhoHtml, source, "fi-aanekosken-uimahalli-vesivelho");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 570 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(entry.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(entry.week[1], [{ start: 840, end: 1230 }]);
  assert.deepEqual(entry.week[4], []);
  assert.deepEqual(entry.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
});

test("VesiVelho throws when the exceptions line changes", () => {
  assert.throws(() => parseVesiVelhoPool(vesiVelhoHtml.replace("ke-pe 23.-25.12.", "ke-to 23.-24.12."), source, "fi-aanekosken-uimahalli-vesivelho"), /VesiVelho exceptions/);
});

test("Suolahti table gives swim -30, Sunday closed, and all holidays unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parseSuolahtiPool(suolahtiHtml, source, "fi-suolahden-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 510 }, { start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[2], [{ start: 360, end: 510 }, { start: 840, end: 1170 }]);
  assert.deepEqual(entry.week[6], []);
  for (const day of ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"]) {
    assert.equal(findException(exceptions, day, "swim").unconfirmed, true, day);
    assert.equal(findException(exceptions, day, "entry").unconfirmed, true, day);
  }
});

test("Kitee closes Friday, ends the edition 2027-01-01, and keeps morning swims", () => {
  const { hours: [swim], exceptions } = parseKiteePool(kiteeHtml, source, "fi-kiteen-uimahalli-vespeli");
  assert.deepEqual(swim.week[0], [{ start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[3], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[4], []);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  assert.equal(swim.validTo, "2027-01-01");
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.throws(() => parseKiteePool(kiteeHtml, { url: source.url, checkedAt: "2027-01-02T09:00:00Z" }, "fi-kiteen-uimahalli-vespeli"), /needs review for the next edition/);
});

test("Ilomantsi encodes the Christmas week, the 23.12 ticket cutoff and the maintenance closure", () => {
  const { hours: [swim, entry], exceptions } = parseIlomantsiPool(ilomantsiHtml, source, "fi-ilomantsin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 420, end: 810 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(entry.week[1], [{ start: 420, end: 780 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 840, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 840, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-11", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-17", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-14", "entry").intervals, []);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
});

test("Ilomantsi throws when the Christmas week drifts from the normal week", () => {
  assert.throws(() => parseIlomantsiPool(ilomantsiHtml.replace("21.12. ma klo 14.00-20.00", "21.12. ma klo 12.00-20.00"), source, "fi-ilomantsin-uimahalli"), /drifted from normal week/);
});

test("Ikaalinen applies the programme exceptions as hall hours", () => {
  const { hours: [swim, entry], exceptions } = parseIkaalinenPool(ikaalinenHoursHtml, ikaalinenChristmasHtml, source, "fi-ikaalisten-kylpyla");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1230 }]);
  assert.deepEqual(swim.week[6], [{ start: 480, end: 1110 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1200 }]);
  assert.deepEqual(entry.week[6], [{ start: 480, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "entry").intervals, [{ start: 480, end: 1140 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 480, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "entry").intervals, [{ start: 480, end: 1200 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
});

test("Luumäki week is the swim week with no offset", () => {
  const { hours: [swim], exceptions } = parseLuumakiPool(luumakiHtml, source, "fi-luumaen-palvelukeskuksen-allasosasto");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(swim.week[4], [{ start: 600, end: 1020 }]);
  assert.deepEqual(swim.week[5], [{ start: 510, end: 780 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 840 }]);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(findException(exceptions, "2026-12-25", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
});

test("Teuva image transcription is kept and records the 21.12–4.1 closure", () => {
  const text = readFileSync(new URL("./fixtures/teuva-christmas-2026.txt", import.meta.url), "utf8");
  for (const day of ["21.12.2026", "24.12.2026", "31.12.2026", "1.1.2027", "4.1.2027"]) {
    assert.match(text, new RegExp(day.replaceAll(".", "\\.") + ": Suljettu"));
  }
  assert.match(text, /5\.1\.2027: Suljetaan klo 18/);
  assert.match(text, /6\.1\.2027: Suljettu \(Loppiainen/);
});
